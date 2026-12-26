# Lean 4 タイピング練習

英数入力の物理キーボードで、Lean 4 の記号を含む mathlib4 の宣言を入力します。教材を読み込むと練習が始まり、記号の入力名は現在位置の近くに表示されます。練習データはページを開いている間だけメモリにあり、再読み込みすると消えます。証明の実行・正しさ判定、アカウント、サーバー保存は行いません。

## 操作

- 記号の入力名は `\` から打ちます。候補名を最後まで打っても自動確定しません。**Enter** で記号を確定します。直後が半角空白なら **Space** で記号と空白1個をまとめて確定できます。
- 改行位置では **Enter** で改行し、その行頭に続く半角空白も同じ1打で通過します。行内の空白はそれぞれ入力します。
- 誤打は赤い範囲を進めます。その範囲を戻すまでは正解扱いになりません。**Backspace** で未確定の入力名、または本文位置を戻します。直前に連続した半角空白が2個以上ある場合は、空白列とその直前の1単位をまとめて戻します。
- **Esc** は入力途中の名前があれば取り消し、なければ一時停止します。停止後は練習面のクリック、英数キー、または Enter で再開します。再開のキーは採点しません。
- 完了後は **Tab** または「次へ (Tab)」で次の教材を抽選します。完了前の Tab は通常のフォーカス移動です。同じ教材の再試行は完了後だけ選べます。
- 記号にポインターを置くと別名を確認できます。「Symbols」からキーボードでも検索できます。停止中の時間は成績に含みません。

完了すると WPM、正確率、練習時間、誤打数と WPM の推移を表示します。WPM は確定した本文5文字を1語として計算します。記号は入力名の長さにかかわらず1文字で、自動で進む字下げは除きます。

## 教材と出典

配布パックには固定した mathlib4 版から選んだ100題を収録しています。各題の本文は270〜330書記素です。教材は宣言の原文範囲を保っており、周囲の import や名前空間が抜粋外にあるため、各題単体で Lean ファイルとして実行できるとは限りません。証明の検査は行いません。題を始めるたびに1題を抽選し、次の題は直前と異なる原文ファイルから優先して選びます。選定したパス、行範囲、宣言名は一覧にまとめています。

固定 mathlib4 版: [`788cec44311d33059c33a64c5c1f032cd6768c64`](https://github.com/leanprover-community/mathlib4/tree/788cec44311d33059c33a64c5c1f032cd6768c64)（Lean `leanprover/lean4:v4.38.0-rc2`）。元ファイルは [`vendor/mathlib4-basic/`](vendor/mathlib4-basic/) に保持し、[`selections.json`](selections.json) の1始まり・両端込みの範囲と本文 SHA-256 を照合します。固定版 VS Code Lean 4 の入力辞書から、教材に現れる記号の対象別名のみを収録します。詳細な blob、コミット、出典は [`sources.lock.json`](sources.lock.json) と [`licenses/NOTICE.md`](licenses/NOTICE.md) を参照してください。

| ID | 宣言 | 固定版原文 |
|---|---|---|
| `math-001` | `lemma map_traj_succ_self` | [`Mathlib/Probability/Kernel/IonescuTulcea/Traj.lean`: 547–551](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/Kernel/IonescuTulcea/Traj.lean#L547-L551) |
| `math-002` | `theorem length_ne_zero` | [`Mathlib/Order/RelSeries.lean`: 209–215](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/RelSeries.lean#L209-L215) |
| `math-003` | `inductive GenerateOpen` | [`Mathlib/Topology/Order.lean`: 62–66](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/Order.lean#L62-L66) |
| `math-004` | `theorem image_succ_Iic` | [`Mathlib/Order/Interval/Set/Fin.lean`: 756–761](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/Interval/Set/Fin.lean#L756-L761) |
| `math-005` | `theorem add_div_of_dvd_right` | [`Mathlib/Data/Nat/ModEq.lean`: 552–558](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/Nat/ModEq.lean#L552-L558) |
| `math-006` | `lemma natAbs_valMinAbs_le` | [`Mathlib/Data/ZMod/ValMinAbs.lean`: 91–97](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/ZMod/ValMinAbs.lean#L91-L97) |
| `math-007` | `lemma eq_induced` | [`Mathlib/CategoryTheory/Sites/Coherent/SheafComparison.lean`: 85–91](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/Sites/Coherent/SheafComparison.lean#L85-L91) |
| `math-008` | `theorem nonneg_mul_lem` | [`Mathlib/NumberTheory/Zsqrtd/Basic.lean`: 670–674](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/Zsqrtd/Basic.lean#L670-L674) |
| `math-009` | `def comp` | [`Mathlib/CategoryTheory/Quotient.lean`: 138–143](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/Quotient.lean#L138-L143) |
| `math-010` | `lemma monotone_orderEmbOfFinWithBot` | [`Mathlib/Probability/Independence/Process/HasIndepIncrements/IsGaussianProcess.lean`: 76–81](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/Independence/Process/HasIndepIncrements/IsGaussianProcess.lean#L76-L81) |
| `math-011` | `theorem colimit_exists_rep` | [`Mathlib/Geometry/RingedSpace/LocallyRingedSpace/HasColimits.lean`: 46–49](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/RingedSpace/LocallyRingedSpace/HasColimits.lean#L46-L49) |
| `math-012` | `theorem annIdealGenerator_eq_zero_iff` | [`Mathlib/LinearAlgebra/AnnihilatingPolynomial.lean`: 87–90](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/AnnihilatingPolynomial.lean#L87-L90) |
| `math-013` | `theorem adjoinRoot_eq_top` | [`Mathlib/RingTheory/AdjoinRoot.lean`: 255–258](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/AdjoinRoot.lean#L255-L258) |
| `math-014` | `inductive LE` | [`Mathlib/Order/Booleanisation.lean`: 75–78](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/Booleanisation.lean#L75-L78) |
| `math-015` | `theorem norm_mkPiAlgebra` | [`Mathlib/Analysis/Normed/Module/Multilinear/Basic.lean`: 734–740](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/Normed/Module/Multilinear/Basic.lean#L734-L740) |
| `math-016` | `lemma isIso_π_f` | [`Mathlib/Algebra/Homology/Factorizations/CM5a.lean`: 275–279](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Homology/Factorizations/CM5a.lean#L275-L279) |
| `math-017` | `theorem catalanSeries_sq_mul_X_add_one` | [`Mathlib/RingTheory/PowerSeries/Catalan.lean`: 50–56](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/PowerSeries/Catalan.lean#L50-L56) |
| `math-018` | `theorem of_iso` | [`Mathlib/CategoryTheory/Limits/Shapes/ZeroObjects.lean`: 108–114](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/Limits/Shapes/ZeroObjects.lean#L108-L114) |
| `math-019` | `theorem epi_snd_of_isLimit` | [`Mathlib/CategoryTheory/Abelian/Basic.lean`: 708–711](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/Abelian/Basic.lean#L708-L711) |
| `math-020` | `theorem Icc_mul_Ico_subset` | [`Mathlib/Algebra/Order/Group/Pointwise/Interval.lean`: 81–86](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Order/Group/Pointwise/Interval.lean#L81-L86) |
| `math-021` | `lemma mabs_eq_mabs` | [`Mathlib/Algebra/Order/Group/Unbundled/Abs.lean`: 210–213](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Order/Group/Unbundled/Abs.lean#L210-L213) |
| `math-022` | `theorem measure_toMeasurable` | [`Mathlib/MeasureTheory/Measure/MeasureSpaceDef.lean`: 360–365](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/Measure/MeasureSpaceDef.lean#L360-L365) |
| `math-023` | `structure IsKolmogorovProcess` | [`Mathlib/Probability/Process/Kolmogorov.lean`: 55–59](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/Process/Kolmogorov.lean#L55-L59) |
| `math-024` | `lemma isCover_iff_subset_cthickening` | [`Mathlib/Topology/MetricSpace/Cover.lean`: 144–147](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/MetricSpace/Cover.lean#L144-L147) |
| `math-025` | `theorem coe_inv` | [`Mathlib/Topology/Algebra/UniformField.lean`: 109–116](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/Algebra/UniformField.lean#L109-L116) |
| `math-026` | `lemma toSubspaceUnit_isMono` | [`Mathlib/Combinatorics/HalesJewett.lean`: 220–224](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/HalesJewett.lean#L220-L224) |
| `math-027` | `lemma mem_span` | [`Mathlib/Geometry/Convex/Cone/Pointed.lean`: 464–468](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Convex/Cone/Pointed.lean#L464-L468) |
| `math-028` | `theorem zpow_add` | [`Mathlib/LinearAlgebra/Matrix/ZPow.lean`: 150–154](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/Matrix/ZPow.lean#L150-L154) |
| `math-029` | `inductive limitsClosure` | [`Mathlib/CategoryTheory/ObjectProperty/LimitsClosure.lean`: 34–38](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/ObjectProperty/LimitsClosure.lean#L34-L38) |
| `math-030` | `theorem linearIndependent_leftExact` | [`Mathlib/Algebra/Category/ModuleCat/Free.lean`: 70–76](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Category/ModuleCat/Free.lean#L70-L76) |
| `math-031` | `class IsManifold` | [`Mathlib/Geometry/Manifold/IsManifold/Basic.lean`: 777–781](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Manifold/IsManifold/Basic.lean#L777-L781) |
| `math-032` | `structure IsFoelner` | [`Mathlib/MeasureTheory/Group/FoelnerFilter.lean`: 87–92](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/Group/FoelnerFilter.lean#L87-L92) |
| `math-033` | `theorem refl` | [`Mathlib/MeasureTheory/Function/AbsolutelyContinuous.lean`: 195–202](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/Function/AbsolutelyContinuous.lean#L195-L202) |
| `math-034` | `theorem isBigO_proximity_characteristic` | [`Mathlib/Analysis/Complex/ValueDistribution/CharacteristicFunction.lean`: 137–141](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/Complex/ValueDistribution/CharacteristicFunction.lean#L137-L141) |
| `math-035` | `theorem baseChange_le_iff` | [`Mathlib/RingTheory/Flat/FaithfullyFlat/Basic.lean`: 633–637](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/Flat/FaithfullyFlat/Basic.lean#L633-L637) |
| `math-036` | `theorem Finite.einfsep` | [`Mathlib/Topology/MetricSpace/Infsep.lean`: 149–152](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/MetricSpace/Infsep.lean#L149-L152) |
| `math-037` | `lemma eRank_le_card_height` | [`Mathlib/LinearAlgebra/Matrix/Rank.lean`: 122–126](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/Matrix/Rank.lean#L122-L126) |
| `math-038` | `inductive IsPoly` | [`Mathlib/NumberTheory/Dioph.lean`: 78–82](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/Dioph.lean#L78-L82) |
| `math-039` | `theorem permMatrix_l2_opNorm_eq` | [`Mathlib/LinearAlgebra/Matrix/Permutation.lean`: 114–118](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/Matrix/Permutation.lean#L114-L118) |
| `math-040` | `theorem isEmbedding_coeFn` | [`Mathlib/Topology/Algebra/Module/Spaces/PointwiseConvergenceCLM.lean`: 94–98](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/Algebra/Module/Spaces/PointwiseConvergenceCLM.lean#L94-L98) |
| `math-041` | `lemma aux` | [`Mathlib/Combinatorics/SimpleGraph/Triangle/Removal.lean`: 66–70](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/SimpleGraph/Triangle/Removal.lean#L66-L70) |
| `math-042` | `inductive MemSpan` | [`Mathlib/LinearAlgebra/Projectivization/Subspace.lean`: 76–80](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/Projectivization/Subspace.lean#L76-L80) |
| `math-043` | `lemma map_id'` | [`Mathlib/Probability/Kernel/Composition/MapComap.lean`: 95–100](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/Kernel/Composition/MapComap.lean#L95-L100) |
| `math-044` | `lemma iIndepSets_congr` | [`Mathlib/Probability/Independence/Kernel/Indep.lean`: 135–143](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/Independence/Kernel/Indep.lean#L135-L143) |
| `math-045` | `class _root_.BoundarylessManifold` | [`Mathlib/Geometry/Manifold/IsManifold/InteriorBoundary.lean`: 168–172](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Manifold/IsManifold/InteriorBoundary.lean#L168-L172) |
| `math-046` | `theorem le_floor_add_floor` | [`Mathlib/Algebra/Order/Floor/Ring.lean`: 199–204](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Order/Floor/Ring.lean#L199-L204) |
| `math-047` | `theorem smooth_iff_locally_isStandardSmooth` | [`Mathlib/RingTheory/RingHom/LocallyStandardSmooth.lean`: 43–47](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/RingHom/LocallyStandardSmooth.lean#L43-L47) |
| `math-048` | `theorem arsinh_neg` | [`Mathlib/Analysis/SpecialFunctions/Arsinh.lean`: 66–71](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/SpecialFunctions/Arsinh.lean#L66-L71) |
| `math-049` | `lemma inner_ortho_nonneg` | [`Mathlib/Geometry/Euclidean/Angle/Unoriented/TriangleInequality.lean`: 35–38](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Euclidean/Angle/Unoriented/TriangleInequality.lean#L35-L38) |
| `math-050` | `theorem le_cofinite_iff_boundary` | [`Mathlib/Order/Filter/Cofinite.lean`: 296–305](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/Filter/Cofinite.lean#L296-L305) |
| `math-051` | `theorem neg_toSimpleFunc` | [`Mathlib/MeasureTheory/Function/SimpleFuncDenseLp.lean`: 593–597](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/Function/SimpleFuncDenseLp.lean#L593-L597) |
| `math-052` | `theorem stronglyAdapted` | [`Mathlib/Probability/Process/Adapted.lean`: 275–280](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/Process/Adapted.lean#L275-L280) |
| `math-053` | `def Presheaf.classifier` | [`Mathlib/CategoryTheory/Topos/Sheaf.lean`: 115–119](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/Topos/Sheaf.lean#L115-L119) |
| `math-054` | `theorem nodup_sublists'` | [`Mathlib/Data/List/Sublists.lean`: 324–330](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/List/Sublists.lean#L324-L330) |
| `math-055` | `theorem dedup_append` | [`Mathlib/Data/List/Dedup.lean`: 131–137](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/List/Dedup.lean#L131-L137) |
| `math-056` | `class ContMDiffVectorBundle` | [`Mathlib/Geometry/Manifold/VectorBundle/Basic.lean`: 307–311](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Manifold/VectorBundle/Basic.lean#L307-L311) |
| `math-057` | `theorem ordConnectedComponent_mem_nhds` | [`Mathlib/Topology/Order/T5.lean`: 29–33](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/Order/T5.lean#L29-L33) |
| `math-058` | `theorem adjugate_mul` | [`Mathlib/LinearAlgebra/Matrix/Adjugate.lean`: 266–270](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/Matrix/Adjugate.lean#L266-L270) |
| `math-059` | `theorem nodup_iff_ne_cons_cons` | [`Mathlib/Data/Multiset/Replicate.lean`: 161–165](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/Multiset/Replicate.lean#L161-L165) |
| `math-060` | `lemma mulHeight_one` | [`Mathlib/NumberTheory/Height/Basic.lean`: 243–249](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/Height/Basic.lean#L243-L249) |
| `math-061` | `lemma isStrictlyPositive_conjSqrt_iff` | [`Mathlib/Analysis/SpecialFunctions/ContinuousFunctionalCalculus/Rpow/ConjSqrt.lean`: 57–62](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/SpecialFunctions/ContinuousFunctionalCalculus/Rpow/ConjSqrt.lean#L57-L62) |
| `math-062` | `theorem rayleighQuotient_le_norm` | [`Mathlib/Analysis/InnerProductSpace/Rayleigh.lean`: 112–115](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/InnerProductSpace/Rayleigh.lean#L112-L115) |
| `math-063` | `lemma continuousAt_zpow` | [`Mathlib/Analysis/Normed/Field/Lemmas.lean`: 259–265](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/Normed/Field/Lemmas.lean#L259-L265) |
| `math-064` | `example declaration` | [`Mathlib/Data/Finsupp/MonomialOrder/DegLex.lean`: 239–244](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/Finsupp/MonomialOrder/DegLex.lean#L239-L244) |
| `math-065` | `theorem Complex.Gamma_one_half_eq` | [`Mathlib/Analysis/SpecialFunctions/Gaussian/GaussianIntegral.lean`: 319–322](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/SpecialFunctions/Gaussian/GaussianIntegral.lean#L319-L322) |
| `math-066` | `def Cofork.ext` | [`Mathlib/CategoryTheory/Limits/Shapes/Equalizers.lean`: 561–568](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/Limits/Shapes/Equalizers.lean#L561-L568) |
| `math-067` | `lemma spanning_iff_eRk_le'` | [`Mathlib/Combinatorics/Matroid/Rank/ENat.lean`: 569–573](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/Matroid/Rank/ENat.lean#L569-L573) |
| `math-068` | `theorem turanDensity_le_one` | [`Mathlib/Combinatorics/SimpleGraph/Extremal/TuranDensity.lean`: 106–110](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/SimpleGraph/Extremal/TuranDensity.lean#L106-L110) |
| `math-069` | `def lmul''` | [`Mathlib/RingTheory/TensorProduct/Maps.lean`: 769–775](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/TensorProduct/Maps.lean#L769-L775) |
| `math-070` | `lemma discriminant_eq_q_prod` | [`Mathlib/NumberTheory/ModularForms/Discriminant.lean`: 112–117](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/ModularForms/Discriminant.lean#L112-L117) |
| `math-071` | `lemma StandardEtalePresentation.hom_ext` | [`Mathlib/RingTheory/Etale/StandardEtale.lean`: 343–348](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/Etale/StandardEtale.lean#L343-L348) |
| `math-072` | `def domDomCongr` | [`Mathlib/LinearAlgebra/TensorProduct/SymmetricMap.lean`: 339–343](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/TensorProduct/SymmetricMap.lean#L339-L343) |
| `math-073` | `theorem chainHeight_coe_univ` | [`Mathlib/Order/Height.lean`: 161–165](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/Height.lean#L161-L165) |
| `math-074` | `theorem toOuterMeasure_caratheodory` | [`Mathlib/Probability/ProbabilityMassFunction/Basic.lean`: 144–149](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Probability/ProbabilityMassFunction/Basic.lean#L144-L149) |
| `math-075` | `def triangleIndices` | [`Mathlib/Combinatorics/Extremal/RuzsaSzemeredi.lean`: 119–126](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/Extremal/RuzsaSzemeredi.lean#L119-L126) |
| `math-076` | `theorem prod_le_borel_prod` | [`Mathlib/MeasureTheory/Constructions/BorelSpace/Basic.lean`: 644–648](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/Constructions/BorelSpace/Basic.lean#L644-L648) |
| `math-077` | `theorem measureReal_sdiff_null'` | [`Mathlib/MeasureTheory/Measure/Real.lean`: 309–313](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/Measure/Real.lean#L309-L313) |
| `math-078` | `lemma strictMono_semilength` | [`Mathlib/Combinatorics/Enumerative/DyckWord.lean`: 469–475](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/Enumerative/DyckWord.lean#L469-L475) |
| `math-079` | `theorem mem_bot` | [`Mathlib/Algebra/Algebra/NonUnitalSubalgebra.lean`: 821–824](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Algebra/NonUnitalSubalgebra.lean#L821-L824) |
| `math-080` | `def add` | [`Mathlib/CategoryTheory/Shift/Basic.lean`: 716–720](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/CategoryTheory/Shift/Basic.lean#L716-L720) |
| `math-081` | `theorem angle_smul_smul` | [`Mathlib/Geometry/Euclidean/Angle/Unoriented/Basic.lean`: 48–51](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Geometry/Euclidean/Angle/Unoriented/Basic.lean#L48-L51) |
| `math-082` | `theorem of_ringEquiv` | [`Mathlib/NumberTheory/NumberField/Basic.lean`: 87–93](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/NumberField/Basic.lean#L87-L93) |
| `math-083` | `theorem continuousAt_add_bot_bot` | [`Mathlib/Topology/Instances/EReal/Lemmas.lean`: 422–426](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/Instances/EReal/Lemmas.lean#L422-L426) |
| `math-084` | `theorem hasProd_ite_eq'` | [`Mathlib/Topology/Algebra/InfiniteSum/Basic.lean`: 166–170](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Topology/Algebra/InfiniteSum/Basic.lean#L166-L170) |
| `math-085` | `theorem wittAdd_zero` | [`Mathlib/RingTheory/WittVector/Defs.lean`: 235–239](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/WittVector/Defs.lean#L235-L239) |
| `math-086` | `theorem csSup_eq_bot` | [`Mathlib/Order/ConditionallyCompleteLattice/Basic.lean`: 253–261](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/ConditionallyCompleteLattice/Basic.lean#L253-L261) |
| `math-087` | `inductive GeneratePiSystem` | [`Mathlib/MeasureTheory/PiSystem.lean`: 234–237](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/MeasureTheory/PiSystem.lean#L234-L237) |
| `math-088` | `inductive IsFiniteLength` | [`Mathlib/RingTheory/FiniteLength.lean`: 30–33](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/RingTheory/FiniteLength.lean#L30-L33) |
| `math-089` | `def D` | [`Mathlib/LinearAlgebra/Matrix/Cartan/Basic.lean`: 175–183](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/LinearAlgebra/Matrix/Cartan/Basic.lean#L175-L183) |
| `math-090` | `theorem g_eq_of_c_eq_one` | [`Mathlib/NumberTheory/Modular.lean`: 330–335](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/Modular.lean#L330-L335) |
| `math-091` | `theorem characteristic_iff_le_comap` | [`Mathlib/Algebra/Group/Subgroup/Basic.lean`: 349–353](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Group/Subgroup/Basic.lean#L349-L353) |
| `math-092` | `theorem eval₂_T` | [`Mathlib/Algebra/Polynomial/Laurent.lean`: 552–558](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Algebra/Polynomial/Laurent.lean#L552-L558) |
| `math-093` | `theorem sameRay_iff_inv_norm_smul_eq` | [`Mathlib/Analysis/Normed/Module/Ray.lean`: 84–87](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Analysis/Normed/Module/Ray.lean#L84-L87) |
| `math-094` | `lemma mersenne_mod_three` | [`Mathlib/NumberTheory/LucasLehmer.lean`: 112–119](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/LucasLehmer.lean#L112-L119) |
| `math-095` | `lemma mul_nonneg_iff` | [`Mathlib/Data/EReal/Operations.lean`: 683–686](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/EReal/Operations.lean#L683-L686) |
| `math-096` | `lemma IsMinor.eq_of_ground_subset` | [`Mathlib/Combinatorics/Matroid/Minor/Order.lean`: 82–86](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Combinatorics/Matroid/Minor/Order.lean#L82-L86) |
| `math-097` | `lemma Icc_succ_pred_eq_Ioo` | [`Mathlib/Order/Interval/Set/SuccPred.lean`: 145–150](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/Interval/Set/SuccPred.lean#L145-L150) |
| `math-098` | `def fromZetaAut` | [`Mathlib/NumberTheory/Cyclotomic/Gal.lean`: 143–147](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/NumberTheory/Cyclotomic/Gal.lean#L143-L147) |
| `math-099` | `inductive SublistForall₂` | [`Mathlib/Data/List/Forall2.lean`: 272–275](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Data/List/Forall2.lean#L272-L275) |
| `math-100` | `lemma predAbove_left_monotone` | [`Mathlib/Order/Fin/Basic.lean`: 251–258](https://github.com/leanprover-community/mathlib4/blob/788cec44311d33059c33a64c5c1f032cd6768c64/Mathlib/Order/Fin/Basic.lean#L251-L258) |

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
