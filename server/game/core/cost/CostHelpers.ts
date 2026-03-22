import { CostAdjustStage } from './CostInterfaces';

/**
 * Single canonical stage order for both evaluation and trigger passes.
 * Increases first so discounts/free see the raised cost; then standard discounts and free;
 * then ModifyPayStage, which receives the post-discount remainder and may override it.
 * Evaluation and trigger must use the same sequence or affordability and payment can disagree.
 */
const costAdjustStagesOrder: readonly CostAdjustStage[] = [
    CostAdjustStage.Increase_2,
    CostAdjustStage.Standard_0,
    CostAdjustStage.PayStage_1
];

/**
 * Returns cost adjust stages in evaluation order (increases → standard discounts/free → pay-stage).
 */
export function getCostAdjustStagesInEvaluationOrder(): CostAdjustStage[] {
    return [...costAdjustStagesOrder];
}

/**
 * Returns cost adjust stages in trigger (apply) order.
 * Same sequence as {@link getCostAdjustStagesInEvaluationOrder}.
 */
export function getCostAdjustStagesInTriggerOrder(): CostAdjustStage[] {
    return [...costAdjustStagesOrder];
}

/**
 * In Lorcana there are no interactive cost adjuster stages (no Exploit, no ExhaustUnits).
 * Always returns false.
 */
export function isInteractiveCostAdjusterStage(_stage: CostAdjustStage): boolean {
    return false;
}

