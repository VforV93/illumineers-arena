/**
 * A simple tracking object for adjusted cost values that supports applying increases and decreases.
 * This mostly exists to serve as a parent class for {@link AdjustedCostEvaluator}, so that there is a consistent
 * interface for applying cost adjustments between the evaluation and the trigger stages.
 *
 * Note: Lorcana has no aspect penalty system, so all aspect-penalty logic from the SWU version is omitted.
 */
export class SimpleAdjustedCost {
    private _value: number;

    public get value(): number {
        return this.computeLowestPossibleCost();
    }

    public constructor(initialCost: number) {
        this._value = Math.max(initialCost, 0);
    }

    public applyStaticIncrease(increaseAmount: number) {
        this._value += increaseAmount;
    }

    public applyStaticDecrease(decreaseAmount: number) {
        this._value = Math.max(this._value - decreaseAmount, 0);
    }

    public setRemainingToDiscountedValue(value: number) {
        this._value = Math.max(value, 0);
    }

    public copy(): SimpleAdjustedCost {
        return this.createCopy();
    }

    protected createCopy(): SimpleAdjustedCost {
        return new SimpleAdjustedCost(this._value);
    }

    protected computeLowestPossibleCost(): number {
        return this._value;
    }
}
