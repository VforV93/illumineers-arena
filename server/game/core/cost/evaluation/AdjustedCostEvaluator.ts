import { SimpleAdjustedCost } from './SimpleAdjustedCost';

/**
 * Evaluation-pass cost tracker. Extends {@link SimpleAdjustedCost} to allow future extensibility
 * (e.g. dynamic opportunity costs) without changing the trigger-pass interface.
 */
export class AdjustedCostEvaluator extends SimpleAdjustedCost {
    protected override createCopy(): AdjustedCostEvaluator {
        return new AdjustedCostEvaluator(this.value);
    }
}
