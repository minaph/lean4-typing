# Lean 4 Typing 設計記録 v2

### 2026-12-26 追記

教材を1題270〜330書記素の100宣言に更新した。下記の600書記素は入力処理の上限であり、実装指示書の初回パックの件数内訳・ハッシュ・再生打数は更新前の検証記録とする。現行の出典は[教材一覧](../../packages/lean-practice/README.md)を参照。

原版の CodeArea は標準の pre を使用する。長い Mathlib の行を狭い画面でも読めるよう、静的版では折り返しを維持する。同じ表示幅・フォントで本文の行が打鍵ごとに移動しないよう、カーソル・略記・改行案内は本文の行幅と行高に影響させない。文字サイズと字間は原版の設定を引き継ぐ。

**目的は、SpeedTyper の一人用コード入力で Mathlib の宣言を打ち、記号に来たときだけ Lean の入力名を練習できることです。** 通常の文字で操作や画面が変わる変更には、原版の根拠か、Lean・静的配信に固有の理由を必要とします。作業の順序と合否は[実装指示書](Lean4-Typing-Implementation.md)で定めます。今回は設計の更新までです。

## 1　原版のコードレビュー

基準は [codicocodes/speedtyper.dev の 7778555](https://github.com/codicocodes/speedtyper.dev/tree/7778555e37a46f1e9e3acd977d25c24685551dc7)。以下、W は `packages/webapp-next`、P は `W/modules/play2`、B は `packages/back-nest/src`、L は `packages/lean-practice`。原版の W・B と調査時の作業ツリーに差分はありません。参照は `git show 7778555:<パス> | nl -ba` で追えます。

| 操作 | 実際の呼出しと根拠 | fork への判断 |
|---|---|---|
| 初回配信・更新 | P/services/Game.ts 10–38,64–95 の接続・play・next → B/races/services/race-manager.service.ts 65–83 の create/refresh → B/challenges/services/challenge.service.ts 25–42 の言語条件付き `RANDOM().getOne()`。B/races/services/race-events.service.ts 16–20 → P/hooks/useChallenge.ts 29–54 で本文初期化 | 1回ごとに1件抽選。通信境界を検証済みのローカルパックに置換。先頭固定、順送り、全件一巡、ビルド時シャッフルは採用しない |
| 開始 | P/containers/CodeTypingContainer.tsx 33–63,76–88 の code 変更で focus、未開始かつ index > 0 で start。P/components/HiddenCodeInput.tsx 60–103 に autoFocus。P/components/play-footer/PlayFooter/PlayFooter.tsx 189–218 の手動開始は複数人のオーナー用 | 配信直後に入力可能。表示・待機では時計を動かさない。サーバーの race_started は一人用では不要 |
| 復帰 | 同 Container のクリック、1秒遅延 blur、W/hooks/useKeyMap.ts 9–50 の document 監視で一部キーを消費して再 focus | 面クリックを保持。検索欄や別操作の打鍵を奪わないよう、面へのフォーカス復帰を入力再開点にする |
| 打鍵 | HiddenCodeInput の textarea 長さ差分と game 依存、P/state/code-store.ts 152–178 の文字列添字比較 | `\all` → ∀ は長さが縮み、𝔽 は UTF-16 で2単位。未確定列を分け、本文は書記素配列にする。BMP の記号すべてが原版で失敗するという意味ではない |
| 採点・終了 | 同 store 144–209 の index と correctIndex、P/hooks/useEndGame.ts 6–14。コメントに反して実式は境界一致も検査する | 誤打も前進、赤い範囲を戻すまで正解は増えない。全文正解だけで完了 |
| 空白 | 同 store 210–247 の前進幅は期待位置が LF なら後続半角空白を含む。後退は直前が2空白以上ならその直前の1字も含む | 原文を保存し、移動幅を原版に戻す。改行と行内空白の違いは後述 |
| 表示 | P/components/CodeArea.tsx 20–60、TypedChars.tsx 11–32、IncorrectChars.tsx 7–49、NextChar.tsx 16–46、W/styles/globals.css、W/tailwind.config.js | 三点・パス・コード、紫の確定部、赤背景、改行 ↵、実測位置のカーソルを維持。強調ライブラリによる DOM 書換えは記号参照を壊すため使わない |
| 次題 | W/pages/index.tsx 41–54,82–113 は完了時に結果へ切替。Tab は完了条件なし、モーダル中を除き2秒抑止付きで game.next。PlayFooter の refresh も next | 完了後の Tab 1回を保証。入力中の Tab と同問再試行は下記の明示的な差分 |

### 変更先の選択

| 案 | 再利用できる部分 | 必要な改変と判定 |
|---|---|---|
| 原版の言語一覧に Lean を追加 | レース、画面、結果 | B/challenges/services/{unsynced-file-filterer.ts,ts-parser.factory.ts,parser.service.ts} は Lean を解析せず、整形で連続空白も変わる。略記・サーバー採点・DB 配信まで変わる。Pages 単独で成立しない |
| W のページを静的出力、または P の部品を直接 import | React の表示部品 | W/pages/_app.tsx 19–84、pages/index.tsx 31–65、P/services/Game.ts がユーザー・ソケットを使用。CodeArea も game-store、NextChar も code/settings-store を参照。切離し、React・Tailwind ビルド、サブパス対応が追加で必要 |
| **既存 L を Pages の配信単位に保つ** | fork に移植済みのコード面、フォント、カーソル、二境界、配信と試験 | 採用。原版 TSX の直接共有はない。原版の入出力例を適合試験にして移植のずれを検知する。新規アプリや汎用入力エンジンを増やさない |

### 手戻りの原因と旧指示の撤回

v1 では、配信を分離する判断から、操作・表示も自由に作り直せると判断しました。さらに独自の6題と固定順を試験の正解にしたため、原版と違っても試験が通る構造でした。以後は次の表を優先し、旧版の図、採点例、試験期待値、参照モデルの判定は失効とします。

| 以前の判断 | 採用する判断 | 防止する回帰 |
|---|---|---|
| 開始、選択、進捗、出典、記録消失の説明を常設 | 自動フォーカス。出典詳細とライセンスはリポジトリと配布物に集約 | 初打前のクリック、情報の重複 |
| 別枠で入力、独自の色・フォント・寸法 | 本文上に未確定列。補助情報だけをカーソル直下へ | 視線移動、折返し時の位置ずれ |
| 誤打時に停止、全空白を手打ち | 原版の二境界と移動幅 | 誤打の見逃し、字下げの余分な打鍵 |
| 自作ドリル、証明の断片、末尾で一覧へ | Mathlib の完全な宣言を毎回抽選 | 文脈のない証明、同一ファイルの連続、順序依存試験 |

## 2　実装が守る振る舞い

### 出題・開始・終了

1. 検証済みの pack を一度だけ読み、初回は全件から一様に1件。NEXT は直前と異なる `origin.path` の全件から一様に選ぶ。該当なしなら直前 ID 以外から選び、1件の場合だけ同題を新試行にする。0件は読込失敗。添字は `floor(random × 候補数)`。ファイル回避は利用者の希望による追加条件。再読込・別タブは独立で、偶然の一致はあり得る。
2. 描画後に面を focus し ready。最初の採点対象キーで live。原版の初回前進に加え、記号の先頭の `\` も練習時間に含める。誤打でも開始。待機、空の BS、非対象キーは開始しない。
3. done では時計と結果を凍結し、面にフォーカスを保つ。結果の既存の読み上げ領域に「Tab で次へ」を表示する。修飾なしの Tab か「次へ」で即時 NEXT。同問再試行は完了時だけの既存練習機能として残し、抽選しない。原版の refresh は同問保証を持たない。長押し除外と新世代の ready 条件で二重遷移を防ぎ、ネットワーク用の待ち時間は設けない。
4. **完了前の Tab は標準フォーカス移動**。Shift+Tab も常に標準。略記を破棄せず Symbols に到達できるよう原版の全域ショートカットを限定する。ダイアログ、検索、他のボタン上では次題に進めない。教材スキップ、途中の再試行・破棄確認は追加しない。

### 本文と打鍵

`0 ≤ correctIndex ≤ i ≤ N`。N は書記素数、正解は [0, correctIndex)、誤りは [correctIndex, i)。`pending` は正解境界の記号に対する有効な入力名の接頭辞。誤打中は隠して保持する。完了条件は `correctIndex === N && pending === ''`。初回だけ done に入る。

| 入力 | 遷移 |
|---|---|
| 通常 | 印字 ASCII は同じ字、Enter は LF と照合。本文中の ASCII のバックスラッシュは普通の1字。正解で両境界、誤打で i だけを進める。赤い範囲がある間は一致しても誤打。末尾の未訂正状態では前進も加算もしない |
| LF 位置 | 正誤にかかわらず LF と直後の連続半角空白を1打で通過。行内は空白ごとに1打。誤改行は赤い ↵、連続空白群は原版同様に赤背景を省く |
| 非 ASCII 記号 | その記号の候補だけを絞り、接頭辞なら i を動かさない。α の `\a` と `\alpha` のような完全一致でも自動展開しない。Enter で記号だけを確定。直後が半角空白の場合に限り Space で記号と空白1個を同時確定 |
| 無効な略記 | 不正な1打で対象記号を赤くして1進む。無効な文字を pending に足さない。BS で境界に戻ったら元の接頭辞を再表示。Esc は pending があればその列だけを取り消し、赤い範囲は残す |
| BS | 赤がなく pending があれば末尾を1字削除。それ以外は原版の本文後退を適用。直前の連続半角空白が k ≥ 2 個なら幅 k+1、他は1。新 i = max(0, i − 幅)、新 correctIndex = min(旧 correctIndex, 新 i)。誤打中でも空白列をまとめて戻すときは正解境界を越え得る。1空白の字下げでは原版どおり最初の BS は空白だけを戻す |
| 除外 | Ctrl・Meta・Alt、repeat、Dead、Process、IME 合成中・229、貼付、drop、直接の Unicode は採点しない。Shift は文字に反映。無修飾の IntlYen で key が ¥ の場合だけ U+005C に写す。IME は既存の英数案内を使う |

ok と bad は受理・誤打のキー回数。接頭辞の1字も受理1、2単位確定や字下げも受理1。BS・Esc・操作キーは集計外で過去の回数は消さない。時間は live 区間の単調時計の差を合計。既存の完了時のみの文字数、受理打鍵、時間、誤打、受理率を維持し、WPM・対戦順位への換算は行わない。

### 表示と中断

- 原版のコード面を基準とし、L の既存値を維持。640px 未満では原版同様にパスを隠す。幅上限1024px、角丸12px、内側16px、背景 #0e0e11、面 #18181b、Fira Code、未入力は #b8b8b8 の80%、正解 #a78bfa、誤り #ef4444、カーソル #d6bcfa。640px 以上は24/32px、字間 .05em、高さ420px。未満は12/16px、−.025em、250px。配色変更、ロゴ、別テーマ、常設の進捗表示は不要。
- 本文の対象 span の直前に pending を挿入し、カーソルはその末尾に1本。案内は記号または入力末尾の実測矩形直下、下に入らなければ上。左右は面内に収める。別記号の hover は現在案内と重ねず、確定済みも参照できる。誤打中は現在案内を隠す。誤った文字には赤背景に加えて細い下線を付け、最初の誤りで既存の読み上げ領域に BS の案内を一度通知する。
- 初期の操作は控えめな灰色の `Symbols` のみ。文字色 #b8b8b8、背景透明、枠なし。クリックまたはキーボードで開き、検索と別名参照に限る。記号を挿入しない。閉じる・Esc・背景クリックで閉じる。モーダルの操作は採点しない。
- blur・hidden・pagehide は ready/live を一度だけ paused にする。空の pending で Esc も停止。停止時だけ「再開」を表示。通常の blur 後は面にフォーカスを戻すと再開する。Esc 停止時は再開ボタンへ focus。Esc・hidden・pagehide による停止後は自動 focus や Tab 移動だけでは再開せず、表示中の面クリックか再開ボタンの操作で元の ready/live に戻す。
- Symbols を面から直接開いたときは、blur 前の状態を記録して閉じたら面へ復帰。Tab で Symbols に移った場合も面からの移動なら同様。明示停止中に開いた場合は停止を保つ。done から開いた場合は結果を保ち面に戻す。別世代、非表示中には古い復帰要求を適用しない。

## 3　教材と配信の境界

[固定 Mathlib](https://github.com/leanprover-community/mathlib4/tree/788cec44311d33059c33a64c5c1f032cd6768c64) の leanprover/lean4:v4.38.0-rc2 を使う。[固定辞書](https://github.com/leanprover/vscode-lean4/blob/ae9dcd79a37a21bcda32ed8994532e06ce1253c9/lean4-unicode-input/src/abbreviations.json) は blob `7318c16e3bd71a33e8d158a9bb3abbed36ae13b7`。[Lean の入力案内](https://lean-lang.org/functional_programming_in_lean/Introduction) に沿って入力名を参照できるようにする。エディタの補完・推測展開、Lean 実行、証明判定は範囲外。

- 今回は100ファイルから各1件。宣言の属性、修飾子、直結する `… in`、構成子、証明末尾、where、deriving を含める。周辺の import・namespace・共有変数は前提とし、単体コンパイルを保証しない。証明だけ、コメント内の例、途中切断、sorry、admit、自作、重複を除く。切り詰めや書換えで収めない。
- 原文はファイルごと Git blob 照合、厳密 UTF-8、CRLF のみ LF 化。1始まり両端込み、行間のみ LF、末尾改行なしで SHA-256 照合。1〜600書記素、前後空白なし。印字 ASCII・LF・辞書にある単一コードポイント以外は生成を止める。辞書は L/src/domain/aliases.mjs の filterAliases と createDict を共用し、教材記号の全別名を配布する。
- 取得は更新時の sync に限定。schema 1、相対 URL、パック・本文の照合、読込失敗時の再取得、端末内の打鍵処理を維持。ライセンス本文と出典索引を L/licenses と dist/licenses に収める。ルート MIT の適用範囲を第三者資料へ広げない。
- Pages は既存の専用 workflow を継続。W・B、既存 CI、DB、認証、解析、外部送信、ランキング、進捗保存、スマートフォン用入力を変更範囲に含めない。これらが必要になったら影響を再評価して別の設計判断を記録する。
