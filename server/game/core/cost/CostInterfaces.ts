import type { CostAdjuster } from './CostAdjuster';
import type { AdjustedCostEvaluator } from './evaluation/AdjustedCostEvaluator';
import type { SimpleAdjustedCost } from './evaluation/SimpleAdjustedCost';

/**
 * The ordered stages of cost adjustment in Lorcana.
 *
 * Evaluation and trigger passes both iterate in the same order so affordability matches payment:
 * Increase_2 → Standard_0 → PayStage_1
 */
export enum CostAdjustStage {

    /** Simple discount / free adjusters (after increases, before pay-stage override) */
    Standard_0 = 'standard_0',

    /** ModifyPayStage — runs last; `payStageAmount` receives the cost after increases and standard adjusters */
    PayStage_1 = 'payStage_1',

    /** Cost increases — first so later stages see the raised cost */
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
