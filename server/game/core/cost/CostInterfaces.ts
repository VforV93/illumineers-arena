import type { CostAdjuster } from './CostAdjuster';
import type { AdjustedCostEvaluator } from './evaluation/AdjustedCostEvaluator';
import type { SimpleAdjustedCost } from './evaluation/SimpleAdjustedCost';

/**
 * The ordered stages of cost adjustment in Lorcana.
 *
 * Evaluation and trigger passes both iterate in the same order so affordability matches payment:
 * Increase_2 → PayStage_1 → Standard_0
 */
export enum CostAdjustStage {

    /** Simple discount / free adjusters (most common) */
    Standard_0 = 'standard_0',

    /** ModifyPayStage adjuster — overrides the remaining cost after discounts */
    PayStage_1 = 'payStage_1',

    /** Cost increases — evaluated first so discounts can see the full cost */
    Increase_2 = 'increase_2'
}

/** Shared shape produced by the evaluation pass and consumed by the trigger pass. */
export interface IAbilityCostAdjustmentProperties {

    /** Adjusters that matched during evaluation, keyed by stage. */
    matchingAdjusters: Map<CostAdjustStage, CostAdjuster[]>;
}

/** Extends the shared shape with the mutable cost tracker and current stage. */
export interface ICostAdjustmentResolutionProperties extends IAbilityCostAdjustmentProperties {
    adjustedCost: SimpleAdjustedCost;
    adjustStage: CostAdjustStage;
}

/** Shape used during the trigger (apply) pass. */
export interface ICostAdjustTriggerResult extends ICostAdjustmentResolutionProperties {

    /** Adjusters that actually fired during this trigger pass (used for limit tracking). */
    triggeredAdjusters: Set<CostAdjuster>;
}

/** Shape used during the evaluation pass. */
export interface ICostAdjustEvaluationIntermediateResult extends ICostAdjustmentResolutionProperties {
    adjustedCost: AdjustedCostEvaluator;
}

export type ICostAdjustResult = ICostAdjustTriggerResult | ICostAdjustEvaluationIntermediateResult;
