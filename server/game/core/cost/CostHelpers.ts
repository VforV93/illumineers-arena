import { CostAdjustStage } from './CostInterfaces';

/**
 * Returns cost adjust stages in evaluation order (backwards: increases first so they are visible
 * to later stages, then discounts).
 */
export function getCostAdjustStagesInEvaluationOrder(): CostAdjustStage[] {
    return [
        CostAdjustStage.Increase_2,
        CostAdjustStage.PayStage_1,
        CostAdjustStage.Standard_0
    ];
}

/**
 * Returns cost adjust stages in trigger (apply) order.
 * Increase_2 is evaluation-only and is not re-applied during payment.
 */
export function getCostAdjustStagesInTriggerOrder(): CostAdjustStage[] {
    return [
        CostAdjustStage.Standard_0,
        CostAdjustStage.PayStage_1
    ];
}

/**
 * In Lorcana there are no interactive cost adjuster stages (no Exploit, no ExhaustUnits).
 * Always returns false.
 */
export function isInteractiveCostAdjusterStage(_stage: CostAdjustStage): boolean {
    return false;
}
