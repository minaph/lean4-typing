# Lean 4 Typing 実装指示書 v2

[設計記録](Lean4-Typing.md)の操作仕様に対する作業順・変更許可範囲・検証手順です。L は `packages/lean-practice`。設計の承認、実装のマージ、Pages の公開確認は別の判定です。

## 1　着手前に照合する版

| 版 | 判定に使う範囲 |
|---|---|
| upstream `7778555e37a46f1e9e3acd977d25c24685551dc7` | 操作、見た目、出題経路の比較基準 |
| 調査時の origin/main `7d83c47119d19740e4edeb5ce030fe23ab4f7edb` | 9題と Pages workflow。リモート追跡参照の値。配信中の SHA は公開作業時に別途照合 |
| ローカル `3b7ad7e` → `d5df0a4` | UI 簡素化・実行時抽選と追随途中のブラウザ試験。未送信の2コミット |
| その上の未コミット作業 | L の README、scripts/{pack,pack.test,sync}.mjs、selections、lock、vendor の旧3件削除と新階層、src/ui/index.mjs の復帰処理。未追跡の docs、devbox 設定も保全 |

調査時の `selections.json` SHA-256 は `2f790b08bf57e42fda90ca35010755ad466d2adb84e07f922c9a3d13caba8a33`、`sources.lock.json` は `9f50c05039d2ef9ba0a5c92d6315471758b623e369f41f0b33c42e2ee70d260d`。違う場合は下記の ID と path を再照合し、古い行番号を機械的に適用しないこと。

### 設計時の実測と修正対象

Node 24.22.3、現行の generatePack・validateText・reduce と Playwright の既存試験で確認。比較用データは作業ツリーと分けた。

| 条件 | 結果 | 結論 |
|---|---|---|
| 未変更の作業ツリー | 単体16/19。ロック対象の8ファイル不足、対象外8ファイルが残存。最初の ENOENT は math-031 | ファイル総数だけでは検出できない。現状はビルド不可 |
| ロックどおりの固定原文で100件を再構成 | 100 ID、100 path、13分野、42件複数行。lemma 44、theorem 43、def 11、inductive 2、example 0。83記号、232別名。全件の blob・本文ハッシュ照合と現行判定で12,891打の再生成功 | 入力可能でも「example を含む」は未達。直前・直後の原文照合も必要 |
| 上記の一時ビルドで既存3ブラウザ試験を1回 | 48成功、10失敗、2件は Chromium 限定のため対象外。E07・E09・E10 が各3件、E11 が WebKit で1件 | 下表の再現条件で切り分ける。試行ごとに抽選結果が変わる |
| 固定原文の実体コピーに下記2件の選定修正を適用 | 単体19/19。2回のビルドで同じ pack。100件、43件複数行、11,751書記素、81記号、228別名、現行の手入力規則で12,822打 | 教材の候補として採用。新しい移動幅、UI、全ブラウザの合格は実装後に判定 |

再生方法は各題で newRun を初期化し、split(text) の ASCII と LF はそのまま、記号は `createDict(pack.aliases).names(unit)[0]` の各字と LF を KEY として順番に reduce へ渡す。各イベントに同じ generation と1ずつ増える時刻を与え、全件で done、bad=0 を検査した。新規則では本文の LF 直後の空白226字を入力列から除くため **12,596打** が予測値。実装後は reducer の返す i から期待列を作らず、原文から独立に作って比較する。この入力列を現行 reducer に渡す反例検査では42件が未完了になった。字下げの変更と再生側の変更は一緒に検証する。

原版の後退幅も実行確認した。Node 24 で packages/webapp-next/modules/play2/state/code-store.ts を型変換し、Zustand の get/set をメモリ上で代用。原版の keyPressFactory → handleKeyPress → handleBackspace を直接呼んだ結果を示す。␣ は半角空白、↵ は LF。記号は原版への直接入力で、略記の試験とは分ける。

| 本文 | BS 直前の入力 | (i, correctIndex) の変化 |
|---|---|---|
| a␣␣b | a␣x | (3,2) → (0,0) |
| ℕ↵␣␣x | ℕz | (4,1) → (1,1) |
| ℕ↵␣␣x | ℕ↵ | (4,4) → (1,1) |
| ℕ↵␣x | ℕ↵ | (3,3) → (2,2) |
| abc | axc | (3,1) → (2,1) |
| ℕ&#92;n␣␣x | ℕ&#92;n␣␣ | (5,5) → (2,2) |

## 2　変更を分担する

```mermaid
flowchart LR
  S[基準版と契約を固定] --> A[教材と出典]
  S --> B[入力と採点]
  S --> C[開始と抽選]
  S --> D[表示とフォーカス]
  S --> E[ブラウザ試験]
  B --> I[統合]
  C --> I
  D --> I
  A --> I
  E --> I
  I --> R[全件再生と3ブラウザ]
  R --> Q[独立レビューと画面確認]
  Q --> P[main 反映と配信判定]
```

**統合担当が最初に行うこと**。作業再開時に `git status --short --untracked-files=all`、`git worktree list`、`git log --oneline origin/main..HEAD`、`git diff --name-status HEAD` を保存。fetch 後の main と比較する。現在の作業ディレクトリには手を入れず、d5df0a4 を起点に新規統合ブランチの別 worktree を作る。L の追跡差分を `git diff --binary HEAD -- packages/lean-practice` で移し、未追跡の Mathlib 階層も実体コピーして照合。元の状態を残したまま統合側で説明可能な差分だけを基準コミットにする。docs は別差分、devbox、dist、artifacts、テスト結果、依存ディレクトリは混ぜない。既存の古い作業ブランチを上書きしない。

**共有契約**。L/contracts.d.ts の Pack schema 1、Run、`newRun(generation, lessonId, packHash)`、`reduce(run,event,now,units,dict)` を維持。app は唯一の世代所有者。UI → app は pause、resume、retry、next、reloadPack。面の KEY、PAUSE、RESUME、NEXT は同じ世代だけを受け付ける。辞書参照は UI 内で完結する。view の status は loading/ready/error、run.phase は ready/live/paused/done。ready の二つの意味を混同しない。各担当は同じ基準コミットから別 worktree を作り、次の範囲だけに書く。

| 担当 | ファイルと具体的な完了条件 |
|---|---|
| A 教材 | L の selections.json、sources.lock.json、vendor、scripts/{sync,pack,pack.test}.mjs、licenses、README.md。第3節を一括で満たす。全件再生は pack.test.mjs で担当し、B の完了前は新移動幅の試験が失敗してよい |
| B 採点 | src/domain/run.mjs、domain.test.mjs、src/input.mjs と input.test.mjs。既存二境界と prefix を保ち、LF 前進幅・BS 後退幅を変更。上の6例を移植し、誤打から正解境界を越える後退と誤改行を試験。キー変換・Tab の既存 canTab は条件が合えば無変更 |
| C 起動 | src/app.mjs と隣接の試験。begin、抽選、世代、面の bindInput・blur・focus・hidden・pagehide を所有。初回・次題・同問で旧 listener を abort → 世代更新 → render → attach → focus の順を一本化 |
| D 表示 | index.html、theme.css、cursor.css、src/ui/{Board,Hint,index}.mjs。操作の表示条件、面の描画、Symbols と復帰、読み上げを所有。辞書・採点の複製、document 全域の採点を禁止 |
| E 受入 | tests/e2e/{fixture.mjs,acceptance.spec.mjs,practice.spec.mjs,recovery.spec.mjs,layout.spec.mjs}。第4節の操作で判定。テスト都合の起動フラグや新しい本番 API を作らない |

- **C と D の引渡し**。C は START、started、CHOOSE、pendingIndex、CANCEL、CONFIRM、LOOKUP と対応 action を撤去する。RETRY と NEXT は done でだけ有効。D はそれに対応する view.started 参照、切替ダイアログ、途中再試行、一時停止ボタン、不要な select 用 CSS を撤去。初期面の自動開始に必要な処理はすでにある。二重に追加しない。停止中は再開、完了時は再試行と次へ、読込失敗時は再取得を表示する。
- **フォーカスの境界**。C は面の blur で停止する。世代につき1つの明示再開フラグを app 内に置く。Esc で停止、hidden、pagehide のときは既に paused でも立てる。面の focus と Symbols の自動復帰は、フラグなし・visible・モーダルなしの paused だけ再開する。D は面クリックと再開ボタンだけで resume を呼ぶ。C は表示中かつモーダルなしでのこの明示操作か新世代の開始でフラグを解除する。再開イベントからの focus は再入時に状態が変わらないようにする。D は面から Symbols への移動を pointerdown または面上の Tab の時点で記録し、モーダルを開いた時点で復帰先と世代を固定する。relatedTarget だけに依存しない。移動先が別なら記録を破棄。再開ボタンが Tab 順に割り込まないよう Symbols を面の直後に置く。閉じる処理は1か所。明示停止からの開閉は Symbols に戻す。非表示のままなら停止を保つ。検索欄の Esc を面に渡さない。
- **統合順**。B → A で全件再生、C と D を対で統合、最後に E。単独で不整合な途中コミットを main に送らない。統合担当だけが契約変更を裁定する。競合したら変更元と両担当の差分を三者比較し、契約を決め直して同じ担当に戻す。選定表・lock・NOTICE は片側採用せず固定原文から再照合する。ロックファイルや依存更新は予定しない。main が進んだら上流差分を取り込み、同じ試験と差分監査を再実行する。
- 既存の src/pack.mjs、src/domain/{aliases,units}.mjs、scripts/build.mjs、Playwright 設定、workflow は現行のまま利用する。境界外の変更が必要なら理由と影響先、試験を記録して再レビューする。

## 3　教材の確定手順

1. [固定コミット](https://github.com/leanprover-community/mathlib4/tree/788cec44311d33059c33a64c5c1f032cd6768c64)のファイルを `vendor/mathlib4-basic/Mathlib/…` に元の階層で置く。同名ファイルがあるため basename へ潰さない。ロックの files と実際の .lean の集合差を両方向に取り、不足する math-031、044、048、050、071、081、094、099 を補う。対象外の8件と旧3件は退避確認後に統合側の配布対象から外す。sync は取得・上書きのみで古いファイルを除去しない。通常ビルドにネットワークを持ち込まない。
2. 現在の ID と配列順は保ち、次の2行を更新する。変更後も同じ原文ファイルを使うため blob は変えない。

| ID | 原文と採用理由 | 本文 SHA-256 |
|---|---|---|
| math-063 | [SetBernoulli.lean 67–68](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/Distributions/SetBernoulli.lean#L67-L68)。直前の `variable (u) in` を含める。title は維持 | `2bc2a8b6050f57dca0412dccbd7e2399b834d323e28538cc38329fc6484e95c8` |
| math-064 | [Module.lean 113–114](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/Complex/Module.lean#L113-L114)。435–437 から実在する example と証明へ変更。title は `example Semiring.toNatAlgebra` | `eb2d03b8d9362bbee01ad0239528c307eed6e10ebe67bc5603c14d6bb1a25fc8` |

3. 初回候補の配布 JSON は `JSON.stringify(pack)` に LF を1つ加えた UTF-8。SHA-256 は `943fe450af7c4c2361a02f02e21818d1d529c347b1b6e1b220aa70b4d928cbde`。更新後の期待内訳は lemma 44、theorem 42、def 11、inductive 2、example 1。件数・宣言種は title だけで判定せず本文で確認。隣接行の属性、非計算指定、局所スコープ、証明の続き、deriving を差分レビューする。ハッシュはこの候補の照合値で、将来の教材更新を妨げる固定テストにはしない。
4. README の古い ID 表と「最後から先頭」、手動字下げ、操作名を更新。licenses/NOTICE.md の旧3件を100件分に更新。path、固定版、対象行、各原文の著作権・著者表示（100ファイルすべての冒頭に Copyright を確認）と抽出方法を照合し、README から参照。既存の辞書・フォント・MIT・Apache 本文を保持。dist/licenses の内容一致を確認。画面にライセンス欄を戻さない。

## 4　受入試験と失敗の切り分け

| 試験 | 入力または条件 | 合格条件 |
|---|---|---|
| 初期・世代 | 初回・Tab・再試行でクリックせず初打、旧面に遅延キー | 面が activeElement。待機0秒、初打が1回だけ入る。旧面の入力、古いダイアログの閉鎖は無効 |
| E01–02 | 試験専用 `∀ n : ℕ, n ≤ n`、`α→𝔽`、別名、末尾 Enter | 前者は14単位21打。後者は3単位。短い完全名で勝手に進まず、隣接記号・非 BMP でも1記号1単位 |
| E03 | `abc` に a,x,c → BS×2 → b,c。∀ に `\al?` → BS → l → Enter | 前者は (i,正解) が (3,1) で未完、(1,1) へ戻り完了。後者は赤1単位から `\al` が復帰。末尾誤打、Esc、無効 Space も確認 |
| E04 | ℕ・LF・空白2・x に `\N` Enter → Enter → BS。別例で文字列 `ℕ\n  x` | 前者の i は1→4→1。LF で誤打なら (4,1) から BS で (1,1)。後者は行内空白2打後に i=5、BS で2。字下げ0、1、2以上と a␣␣b の誤打後 BS → (0,0) も単体で検査 |
| E05–06 | 入力途中・明示停止・完了から Symbols、Esc と閉じる、面クリック、blur と hidden の重複 | a → Symbols → 閉じる → b が3エンジンで ab。接頭辞保持、60秒停止分を除外。E06 は hidden を true にしたままクリックしているため、false に戻して visibilitychange を送り、面を自動 focus させても停止維持・時間不変を確認し、その後の面クリックまたは再開ボタンで1度だけ復帰させる。検索は無採点。停止中は勝手に再開しない |
| E07 | 初回乱数0で a→β→a、同問再試行、旧 listener | 初回の偶然に依存しない。RETRY は抽選なし。新世代のみ入力可能 |
| E08 | 404・破損・未知 schema・10秒超過・遅着・再取得 | 未検証データを描画しない。旧成功・旧失敗とも再取得結果を上書きしない |
| E09 | 実 pack 全件を単体再生。ブラウザは実 pack の本文と表示を照合し、代表宣言を完走 | fixture の循環期待を削除。4題 A,B,C,D、全て local で乱数0なら A→B→A。異なる path 優先は mathlib 形式の別ケースで検査 |
| E10 | 2題 `∀ x` と α、辞書に all と alpha を必ず登録。初回乱数0。読込後オフラインで再試行・次題 | α の辞書欠落で loader が停止する旧 fixture を修正。初期静的取得以外の送信・WS なし |
| E11 | IME、貼付、長押し、JIS、Tab、Shift+Tab、完了時 Tab | 合成中は無採点。未完 Tab は世代・未確定列を維持。WebKit では Tab でボタンへ移る前提を置かず、明示 blur の停止試験と実際のフォーカス移動試験を分離。完了時は1回で次題 |
| E12 | 390、639、640、734、1280px、200%拡大、600単位、折返し、スクロール、フォント読込後 | 原版寸法、細い下線、末尾 caret、案内と hover の非重複、横溢れなし。Chromium の既存フレーム測定を記録 |

抽選試験ではテスト内だけで読み込み前に乱数を固定し、0 と1直前、同一ファイルしかない場合、1件、0件を分ける。例として A1,A2,B,C で A1 の次は B または C。試験で1つの順序を強制しても本番側に seed やセレクタを設けない。自作の短文は fixture に限定する。

## 5　統合・公開の判定

L で Node 24 を使用。試験ごとに実体コピーまたは作業ツリーを使う。破損注入試験が参照元を書き換えるため vendor のシンボリックリンクは使わない。

```sh
npm ci
npm run build
npm test
npx playwright install --with-deps chromium firefox webkit
npm run test:e2e
```

1. Linux CI の `.github/workflows/lean-practice.yml` で2回の build の全ファイル SHA-256 一致、単体・3ブラウザの成功を確認。異なる worktree の同時実行では LEAN_PRACTICE_E2E_PORT を分け、既存サーバーを誤用しない。失敗時は SHA、試験名、乱数列、trace とスクリーンショットを残す。
2. マージ前に原版・fork の同じ幅の比較画像を UI レビュワーに渡す。初期・略記・誤打・Symbols 復帰・完了を比較。物理 JIS、IME、読み上げは実機で OS、配列、ブラウザと結果を記録。合成イベントの成功だけで実機対応済みにしない。未確認項目を残した場合は公開可否を再審査する。
3. 統合差分と文書を独立レビュワーが確認。試験失敗、説明のない原版との差、出典欠落、未解決の重大指摘があれば main に入れない。PR では deploy しない。main への push または main 手動実行で検証済みの L/dist だけが Pages に渡る。文書だけの push も対象なので作業中の main をそのまま送らない。
4. 配信後は Actions の SHA と環境 URL を確認し、`/lean4-typing/` で HTML、CSS、フォント、JS、pack、licenses を確認。キャッシュなしで初打、誤打訂正、記号、Tab を再確認。障害時は次の展開を止め、最後に動作を確認した版との差分だけを revert する PR を作り、同じ CI と Pages 配信を通して再確認。旧資産の残存や HTML 単体の差し戻しを前提にしない。
