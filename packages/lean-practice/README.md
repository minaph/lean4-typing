# Lean 4 タイピング練習

英数入力の物理キーボードで、Lean 4 の記号を含む mathlib4 の宣言を入力します。教材を読み込むと練習が始まり、記号の入力名は現在位置の近くに表示されます。練習データはページを開いている間だけメモリにあり、再読み込みすると消えます。証明の実行・正しさ判定、アカウント、サーバー保存は行いません。

## 操作

- 記号の入力名は `\` から打ちます。候補名を最後まで打っても自動確定しません。**Enter** で記号を確定します。直後が半角空白なら **Space** で記号と空白1個をまとめて確定できます。
- 改行位置では **Enter** で改行し、その行頭に続く半角空白も同じ1打で通過します。行内の空白はそれぞれ入力します。
- 誤打は赤い範囲を進めます。その範囲を戻すまでは正解扱いになりません。**Backspace** で未確定の入力名、または本文位置を戻します。直前に連続した半角空白が2個以上ある場合は、空白列とその直前の1単位をまとめて戻します。
- **Esc** は入力途中の名前があれば取り消し、なければ一時停止します。停止後は再開ボタンまたは練習面のクリックで戻ります。
- 完了後は **Tab** または「次へ」で次の教材を抽選します。完了前の Tab は通常のフォーカス移動です。同じ教材の再試行は完了後だけ選べます。
- 記号にポインターを置くと別名を確認できます。「Symbols」からキーボードでも検索できます。停止中の時間は成績に含みません。

## 教材と出典

配布パックには固定した mathlib4 版から選んだ100題を収録しています。教材は宣言の原文範囲を保っており、周囲の import や名前空間が抜粋外にあるため、各題単体で Lean ファイルとして実行できるとは限りません。証明の検査は行いません。題を始めるたびに1題を抽選し、次の題は直前と異なる原文ファイルから優先して選びます。選定したパス、行範囲、宣言名は一覧にまとめています。

固定 mathlib4 版: [`788cec44311d33059c33a64c5c1f032cd6768c64`](https://github.com/leanprover-community/mathlib4/tree/788cec44311d33059c33a64c5c1f032cd6768c64)（Lean `leanprover/lean4:v4.38.0-rc2`）。元ファイルは [`vendor/mathlib4-basic/`](vendor/mathlib4-basic/) に保持し、[`selections.json`](selections.json) の1始まり・両端込みの範囲と本文 SHA-256 を照合します。固定版 VS Code Lean 4 の入力辞書から、教材に現れる記号の対象別名のみを収録します。詳細な blob、コミット、出典は [`sources.lock.json`](sources.lock.json) と [`licenses/NOTICE.md`](licenses/NOTICE.md) を参照してください。

| ID | 宣言 | 固定版原文 |
|---|---|---|
| `math-001` | `lemma pointwise_smul_le_iff₀` | [`Mathlib/Algebra/GroupWithZero/Subgroup.lean`: 144](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/GroupWithZero/Subgroup.lean#L144-L144) |
| `math-002` | `theorem mellin_comp_inv` | [`Mathlib/Analysis/MellinTransform.lean`: 153–155](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/MellinTransform.lean#L153-L155) |
| `math-003` | `lemma coe_of` | [`Mathlib/Topology/Convenient/Category.lean`: 109](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/Convenient/Category.lean#L109-L109) |
| `math-004` | `lemma addSubmonoid_closure_range_mul_self` | [`Mathlib/Algebra/Order/Star/Int.lean`: 34–36](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Order/Star/Int.lean#L34-L36) |
| `math-005` | `lemma prod_Ioi_mul_eq_prod_Ici` | [`Mathlib/Algebra/Order/BigOperators/Group/LocallyFinite.lean`: 79–81](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Order/BigOperators/Group/LocallyFinite.lean#L79-L81) |
| `math-006` | `lemma toFun_eq_coe` | [`Mathlib/Order/Hom/BoundedLattice.lean`: 377](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/Hom/BoundedLattice.lean#L377-L377) |
| `math-007` | `lemma top_epow` | [`Mathlib/Data/ENat/Pow.lean`: 66–69](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/ENat/Pow.lean#L66-L69) |
| `math-008` | `theorem inversion_dist_center` | [`Mathlib/Geometry/Euclidean/Inversion/Basic.lean`: 79–84](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Euclidean/Inversion/Basic.lean#L79-L84) |
| `math-009` | `lemma sigmoid_lt_iff` | [`Mathlib/Analysis/SpecialFunctions/Sigmoid.lean`: 242](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/SpecialFunctions/Sigmoid.lean#L242-L242) |
| `math-010` | `theorem map_zero` | [`Mathlib/Combinatorics/Additive/AP/Three/Behrend.lean`: 138](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/Additive/AP/Three/Behrend.lean#L138-L138) |
| `math-011` | `lemma ext` | [`Mathlib/Combinatorics/Quiver/SingleObj.lean`: 48](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/Quiver/SingleObj.lean#L48-L48) |
| `math-012` | `lemma conjLIE_toCLE` | [`Mathlib/Analysis/Complex/Basic.lean`: 262](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/Complex/Basic.lean#L262-L262) |
| `math-013` | `lemma boolKernel_apply` | [`Mathlib/Probability/Kernel/Basic.lean`: 438](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/Kernel/Basic.lean#L438-L438) |
| `math-014` | `lemma MeasuredSets.edist_def` | [`Mathlib/MeasureTheory/Measure/MeasuredSets.lean`: 54](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/Measure/MeasuredSets.lean#L54-L54) |
| `math-015` | `lemma ceil_div_ceil_inv_sub_one` | [`Mathlib/Algebra/Order/Floor/Ring.lean`: 822–830](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Order/Floor/Ring.lean#L822-L830) |
| `math-016` | `theorem Zag.symm` | [`Mathlib/CategoryTheory/IsConnected.lean`: 313](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/IsConnected.lean#L313-L313) |
| `math-017` | `lemma val_one` | [`Mathlib/RingTheory/Bialgebra/GroupLike.lean`: 73](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/Bialgebra/GroupLike.lean#L73-L73) |
| `math-018` | `theorem det_comm` | [`Mathlib/LinearAlgebra/Determinant.lean`: 77–78](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/Determinant.lean#L77-L78) |
| `math-019` | `lemma le_egirth` | [`Mathlib/Combinatorics/SimpleGraph/Girth.lean`: 32–34](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/SimpleGraph/Girth.lean#L32-L34) |
| `math-020` | `theorem apply_eq_zero_iff` | [`Mathlib/Probability/ProbabilityMassFunction/Basic.lean`: 92–93](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/ProbabilityMassFunction/Basic.lean#L92-L93) |
| `math-021` | `inductive Palindrome` | [`Mathlib/Data/List/Palindrome.lean`: 42–45](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/List/Palindrome.lean#L42-L45) |
| `math-022` | `lemma probReal_univ` | [`Mathlib/MeasureTheory/Measure/Typeclasses/Probability.lean`: 118](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/Measure/Typeclasses/Probability.lean#L118-L118) |
| `math-023` | `theorem zero` | [`Mathlib/MeasureTheory/Integral/FinMeasAdditive.lean`: 66](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/Integral/FinMeasAdditive.lean#L66-L66) |
| `math-024` | `lemma signedDist_vadd_vadd` | [`Mathlib/Geometry/Euclidean/SignedDist.lean`: 141–142](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Euclidean/SignedDist.lean#L141-L142) |
| `math-025` | `lemma coe_le_coe` | [`Mathlib/MeasureTheory/Function/SimpleFunc.lean`: 679](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/Function/SimpleFunc.lean#L679-L679) |
| `math-026` | `theorem IsCoprime.mul_dvd` | [`Mathlib/RingTheory/Coprime/Basic.lean`: 125–132](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/Coprime/Basic.lean#L125-L132) |
| `math-027` | `lemma lt_def` | [`Mathlib/Data/DFinsupp/Order.lean`: 71](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/DFinsupp/Order.lean#L71-L71) |
| `math-028` | `lemma disjointSum_comm` | [`Mathlib/Combinatorics/Matroid/Sum.lean`: 282–286](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/Matroid/Sum.lean#L282-L286) |
| `math-029` | `theorem sub_domain` | [`Mathlib/LinearAlgebra/LinearPMap.lean`: 551](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/LinearPMap.lean#L551-L551) |
| `math-030` | `theorem projIic_of_mem` | [`Mathlib/Order/Interval/Set/ProjIcc.lean`: 96](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/Interval/Set/ProjIcc.lean#L96-L96) |
| `math-031` | `def dynkinGraph` | [`Mathlib/LinearAlgebra/Matrix/Cartan/Classification.lean`: 358](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/Matrix/Cartan/Classification.lean#L358-L358) |
| `math-032` | `lemma flip_pt` | [`Mathlib/CategoryTheory/Limits/Shapes/Pullback/PullbackCone.lean`: 308](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/Limits/Shapes/Pullback/PullbackCone.lean#L308-L308) |
| `math-033` | `theorem toSignedMeasure_zero` | [`Mathlib/MeasureTheory/VectorMeasure/Decomposition/Jordan.lean`: 151–154](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/VectorMeasure/Decomposition/Jordan.lean#L151-L154) |
| `math-034` | `theorem refl_symm` | [`Mathlib/Topology/MetricSpace/DilationEquiv.lean`: 110](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/MetricSpace/DilationEquiv.lean#L110-L110) |
| `math-035` | `lemma primorial_eq_prod_primesLE` | [`Mathlib/NumberTheory/Primorial.lean`: 39](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/Primorial.lean#L39-L39) |
| `math-036` | `lemma IsOrthogonal.symm` | [`Mathlib/LinearAlgebra/RootSystem/Defs.lean`: 591](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/RootSystem/Defs.lean#L591-L591) |
| `math-037` | `theorem conjugateEquiv_symm_id` | [`Mathlib/CategoryTheory/Bicategory/Adjunction/Mate.lean`: 433–435](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/Bicategory/Adjunction/Mate.lean#L433-L435) |
| `math-038` | `theorem card_Ici` | [`Mathlib/Order/Interval/Finset/Fin.lean`: 880–882](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/Interval/Finset/Fin.lean#L880-L882) |
| `math-039` | `theorem partOfVertex_ne_of_adj` | [`Mathlib/Combinatorics/SimpleGraph/Partition.lean`: 91–95](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/SimpleGraph/Partition.lean#L91-L95) |
| `math-040` | `theorem one` | [`Mathlib/RingTheory/WittVector/Basic.lean`: 93](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/WittVector/Basic.lean#L93-L93) |
| `math-041` | `lemma measurable_toAdd` | [`Mathlib/MeasureTheory/MeasurableSpace/Constructions.lean`: 85](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/MeasurableSpace/Constructions.lean#L85-L85) |
| `math-042` | `theorem ball_eq_Ioo` | [`Mathlib/Topology/Instances/Int.lean`: 54–55](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/Instances/Int.lean#L54-L55) |
| `math-043` | `theorem expand_eval` | [`Mathlib/Algebra/Polynomial/Expand.lean`: 170–173](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Polynomial/Expand.lean#L170-L173) |
| `math-044` | `lemma id_apply` | [`Mathlib/Geometry/Manifold/Category/MfldCat/OfModel.lean`: 109](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Manifold/Category/MfldCat/OfModel.lean#L109-L109) |
| `math-045` | `lemma ofVal_ratCast` | [`Mathlib/Topology/Algebra/Valued/WithVal.lean`: 375](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/Algebra/Valued/WithVal.lean#L375-L375) |
| `math-046` | `theorem symmDiff_of_ge` | [`Mathlib/Order/SymmDiff.lean`: 130–132](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/SymmDiff.lean#L130-L132) |
| `math-047` | `lemma nonempty_uIoo` | [`Mathlib/Order/Interval/Set/UnorderedInterval.lean`: 373–374](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/Interval/Set/UnorderedInterval.lean#L373-L374) |
| `math-048` | `theorem EqOn.mono` | [`Mathlib/Data/Set/Function.lean`: 83](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/Set/Function.lean#L83-L83) |
| `math-049` | `lemma dual_eq_dual_id_map` | [`Mathlib/Geometry/Convex/Cone/Dual.lean`: 126](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Convex/Cone/Dual.lean#L126-L126) |
| `math-050` | `theorem norm_def` | [`Mathlib/NumberTheory/NumberField/FiniteAdeleRing.lean`: 110](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/NumberField/FiniteAdeleRing.lean#L110-L110) |
| `math-051` | `theorem image_succ_Ici` | [`Mathlib/Order/Interval/Set/Fin.lean`: 753](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/Interval/Set/Fin.lean#L753-L753) |
| `math-052` | `def HarmonicAt` | [`Mathlib/Analysis/InnerProductSpace/Harmonic/Basic.lean`: 41](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/InnerProductSpace/Harmonic/Basic.lean#L41-L41) |
| `math-053` | `theorem einfsep_pair` | [`Mathlib/Topology/MetricSpace/Infsep.lean`: 177–180](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/MetricSpace/Infsep.lean#L177-L180) |
| `math-054` | `theorem inv` | [`Mathlib/NumberTheory/Padics/PadicVal/Basic.lean`: 253–258](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/Padics/PadicVal/Basic.lean#L253-L258) |
| `math-055` | `lemma conjTranspose_invOf` | [`Mathlib/LinearAlgebra/Matrix/Invertible.lean`: 89](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/Matrix/Invertible.lean#L89-L89) |
| `math-056` | `lemma condVar_of_not_le` | [`Mathlib/Probability/CondVar.lean`: 54](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/CondVar.lean#L54-L54) |
| `math-057` | `theorem extend_target_subset_range` | [`Mathlib/Geometry/Manifold/IsManifold/ExtChartAt.lean`: 164](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Manifold/IsManifold/ExtChartAt.lean#L164-L164) |
| `math-058` | `def CondIndepSets` | [`Mathlib/Probability/Independence/Conditional.lean`: 94–96](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/Independence/Conditional.lean#L94-L96) |
| `math-059` | `def toOrderMonoidWithZeroHom` | [`Mathlib/Algebra/Order/Hom/MonoidWithZero.lean`: 317](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Order/Hom/MonoidWithZero.lean#L317-L317) |
| `math-060` | `theorem congr` | [`Mathlib/MeasureTheory/Measure/NullMeasurable.lean`: 128–130](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/Measure/NullMeasurable.lean#L128-L130) |
| `math-061` | `theorem stronglyMeasurable_limitProcess` | [`Mathlib/Probability/Process/LimitProcess.lean`: 169–172](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/Process/LimitProcess.lean#L169-L172) |
| `math-062` | `def FilteredFinalModel` | [`Mathlib/CategoryTheory/Filtered/FinallySmall.lean`: 88](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/Filtered/FinallySmall.lean#L88-L88) |
| `math-063` | `lemma setBernoulli_zero` | [`Mathlib/Probability/Distributions/SetBernoulli.lean`: 67–68](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/Distributions/SetBernoulli.lean#L67-L68) |
| `math-064` | `example Semiring.toNatAlgebra` | [`Mathlib/LinearAlgebra/Complex/Module.lean`: 113–114](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/Complex/Module.lean#L113-L114) |
| `math-065` | `theorem DirSupInaccOn.of_isEmpty` | [`Mathlib/Order/DirSupClosed.lean`: 72](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/DirSupClosed.lean#L72-L72) |
| `math-066` | `lemma toPointedCone_le` | [`Mathlib/Geometry/Convex/Cone/Face/Lattice.lean`: 64](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Convex/Cone/Face/Lattice.lean#L64-L64) |
| `math-067` | `lemma norm_cfcHom` | [`Mathlib/Analysis/CStarAlgebra/ContinuousFunctionalCalculus/Isometric.lean`: 62–64](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/CStarAlgebra/ContinuousFunctionalCalculus/Isometric.lean#L62-L64) |
| `math-068` | `lemma valuation_p_ne_zero` | [`Mathlib/NumberTheory/Padics/ValuativeRel.lean`: 40–41](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/Padics/ValuativeRel.lean#L40-L41) |
| `math-069` | `def Λ₀` | [`Mathlib/NumberTheory/LSeries/AbstractFuncEq.lean`: 379](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/LSeries/AbstractFuncEq.lean#L379-L379) |
| `math-070` | `theorem rank_real_complex'.` | [`Mathlib/LinearAlgebra/Complex/FiniteDimensional.lean`: 37–38](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/Complex/FiniteDimensional.lean#L37-L38) |
| `math-071` | `lemma hom_comp` | [`Mathlib/Algebra/Category/CommHopfAlgCat.lean`: 88](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Category/CommHopfAlgCat.lean#L88-L88) |
| `math-072` | `theorem moebius_apply_one` | [`Mathlib/NumberTheory/ArithmeticFunction/Moebius.lean`: 69](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/ArithmeticFunction/Moebius.lean#L69-L69) |
| `math-073` | `def evalWord` | [`Mathlib/Combinatorics/Quiver/Schreier.lean`: 196](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/Quiver/Schreier.lean#L196-L196) |
| `math-074` | `theorem vadd_closedBall` | [`Mathlib/Analysis/Normed/Module/Seminorm/Basic.lean`: 755–757](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/Normed/Module/Seminorm/Basic.lean#L755-L757) |
| `math-075` | `theorem tail_even` | [`Mathlib/Data/Stream/Init.lean`: 396–399](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/Stream/Init.lean#L396-L399) |
| `math-076` | `theorem log_monotone` | [`Mathlib/Analysis/SpecialFunctions/Log/ENNRealLog.lean`: 88](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/SpecialFunctions/Log/ENNRealLog.lean#L88-L88) |
| `math-077` | `theorem id_comp` | [`Mathlib/Combinatorics/SimpleGraph/Maps.lean`: 560](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/SimpleGraph/Maps.lean#L560-L560) |
| `math-078` | `lemma mono₁` | [`Mathlib/CategoryTheory/Triangulated/Pretriangulated.lean`: 314](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/Triangulated/Pretriangulated.lean#L314-L314) |
| `math-079` | `lemma row_map` | [`Mathlib/LinearAlgebra/Matrix/Defs.lean`: 745](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/Matrix/Defs.lean#L745-L745) |
| `math-080` | `theorem infinite_deficient` | [`Mathlib/NumberTheory/FactorisationProperties.lean`: 171–175](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/FactorisationProperties.lean#L171-L175) |
| `math-081` | `lemma BinaryFan.swap_fst` | [`Mathlib/CategoryTheory/Limits/Shapes/BinaryProducts/BinaryFan.lean`: 316](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/Limits/Shapes/BinaryProducts/BinaryFan.lean#L316-L316) |
| `math-082` | `lemma rlp_pushouts` | [`Mathlib/CategoryTheory/MorphismProperty/LiftingProperty.lean`: 133–138](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/MorphismProperty/LiftingProperty.lean#L133-L138) |
| `math-083` | `lemma inf_apply` | [`Mathlib/Topology/ContinuousMap/Ordered.lean`: 64](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/ContinuousMap/Ordered.lean#L64-L64) |
| `math-084` | `def conductorSet` | [`Mathlib/NumberTheory/DirichletCharacter/Basic.lean`: 233](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/DirichletCharacter/Basic.lean#L233-L233) |
| `math-085` | `theorem neg_rotation` | [`Mathlib/Geometry/Euclidean/Angle/Oriented/Rotation.lean`: 165–166](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Euclidean/Angle/Oriented/Rotation.lean#L165-L166) |
| `math-086` | `lemma coeff_one_substInv` | [`Mathlib/RingTheory/PowerSeries/Substitution.lean`: 544–548](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/PowerSeries/Substitution.lean#L544-L548) |
| `math-087` | `lemma intCast_div_eq_divInt` | [`Mathlib/Data/Rat/Defs.lean`: 244](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/Rat/Defs.lean#L244-L244) |
| `math-088` | `lemma order_mul` | [`Mathlib/RingTheory/HahnSeries/Multiplication.lean`: 1009–1015](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/HahnSeries/Multiplication.lean#L1009-L1015) |
| `math-089` | `def Pointed` | [`Mathlib/Geometry/Convex/Cone/Basic.lean`: 286](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Convex/Cone/Basic.lean#L286-L286) |
| `math-090` | `def toFun` | [`Mathlib/RingTheory/PolynomialLaw/Basic.lean`: 334](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/PolynomialLaw/Basic.lean#L334-L334) |
| `math-091` | `theorem repr_zero_mem_span` | [`Mathlib/RingTheory/IsAdjoinRoot.lean`: 172](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/IsAdjoinRoot.lean#L172-L172) |
| `math-092` | `theorem union_mem_nhdsSet` | [`Mathlib/Topology/NhdsSet.lean`: 164–166](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/NhdsSet.lean#L164-L166) |
| `math-093` | `theorem zero_le_restrict_not_measurable` | [`Mathlib/MeasureTheory/VectorMeasure/Order.lean`: 195–196](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/VectorMeasure/Order.lean#L195-L196) |
| `math-094` | `theorem iUnion_def` | [`Mathlib/Analysis/BoxIntegral/Partition/Tagged.lean`: 64](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/BoxIntegral/Partition/Tagged.lean#L64-L64) |
| `math-095` | `theorem map_sub` | [`Mathlib/Algebra/Order/AbsoluteValue/Basic.lean`: 231](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Order/AbsoluteValue/Basic.lean#L231-L231) |
| `math-096` | `lemma map_ε_comp_counit_app_unit` | [`Mathlib/CategoryTheory/Monoidal/Functor.lean`: 1015–1017](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/Monoidal/Functor.lean#L1015-L1017) |
| `math-097` | `inductive Fin2` | [`Mathlib/Data/Fin/Fin2.lean`: 38–42](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/Fin/Fin2.lean#L38-L42) |
| `math-098` | `theorem mem_support_map_iff` | [`Mathlib/Probability/ProbabilityMassFunction/Constructions.lean`: 59](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/ProbabilityMassFunction/Constructions.lean#L59-L59) |
| `math-099` | `def Preconnected` | [`Mathlib/Combinatorics/SimpleGraph/Connectivity/Connected.lean`: 244](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/SimpleGraph/Connectivity/Connected.lean#L244-L244) |
| `math-100` | `lemma mem_pair` | [`Mathlib/Data/List/Basic.lean`: 70–71](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/List/Basic.lean#L70-L71) |

## ローカルで開く

Node.js 24 と npm を使い、このディレクトリで実行します。

```sh
npm ci
npm run build
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

[練習画面](http://127.0.0.1:8080/)を開きます。教材の照合に Web Crypto を使うため、ローカル以外では HTTPS で配信してください。Next.js、データベース、認証設定は不要です。

## 試験

```sh
npm test
npx playwright install --with-deps chromium firefox webkit
npm run test:e2e
```

日本語配列の実機確認では、macOS と Windows の英数入力・IME 変換中のキー値と二重入力の有無を記録します。合成イベントによる試験結果と区別してください。

## 教材の更新と配信

通常ビルドは固定資料を使い、ネットワークへアクセスしません。資料を更新するときは `sources.lock.json` の固定版と Git blob を確認して `npm run sync` を実行し、原文差分・行範囲・本文ハッシュ・ライセンス表示を確認してから生成と試験を行います。

配信対象は `dist/` のみです。ローカル試験では同じホストのルートまたはサブパスに配置できます。第三者資料のライセンス本文・出典は [`licenses/`](licenses/) に収録し、ルートの MIT ライセンスは独自のパッケージコードに限ります。
