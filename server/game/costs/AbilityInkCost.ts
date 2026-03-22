import type { AbilityContext } from '../core/ability/AbilityContext';
import type { ICardWithCostProperty } from '../core/card/propertyMixins/Cost';
import type { AbilityType } from '../core/Constants';
import { InkCost } from './InkCost';

/**
 * Represents the ink cost for triggering an ability (as opposed to playing a card).
 * Cost adjustment is fully handled by the base {@link InkCost} two-pass model.
 */
export class AbilityInkCost extends InkCost {
    public readonly isPlayCost = false;
    public readonly abilityType: AbilityType;

    public constructor(abilityType: AbilityType, resources: number = 0) {
        super(resources);
        this.abilityType = abilityType;
    }

    public override canPay(context: AbilityContext<ICardWithCostProperty>): boolean {
        if (!('printedCost' in context.source)) {
            return false;
        }
        return super.canPay(context);
    }
}
