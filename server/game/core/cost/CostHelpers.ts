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
 * Must mirror {@link getCostAdjustStagesInEvaluationOrder} so the trigger pass replays the same
 * transformations as the evaluate pass (starting from the base resource cost each time).
 */
export function getCostAdjustStagesInTriggerOrder(): CostAdjustStage[] {
    return [
        CostAdjustStage.Increase_2,
        CostAdjustStage.PayStage_1,
        CostAdjustStage.Standard_0
    ];
}

/**
 * In Lorcana there are no interactive cost adjuster stages (no Exploit, no ExhaustUnits).
 * Always returns false.
 */
export function isInteractiveCostAdjusterStage(_stage: CostAdjustStage): boolean {
    return false;
}
