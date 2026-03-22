import { CostAdjustStage } from './CostInterfaces';

/**
 * Single canonical stage order for both evaluation and trigger passes.
 * Increases first so later stages see the raised cost; then pay-stage overrides; then standard discounts.
 * Evaluation and trigger must use the same sequence or affordability and payment can disagree.
 */
const costAdjustStagesOrder: readonly CostAdjustStage[] = [
    CostAdjustStage.Increase_2,
    CostAdjustStage.PayStage_1,
    CostAdjustStage.Standard_0
];

/**
 * Returns cost adjust stages in evaluation order (increases → pay-stage → standard discounts).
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
