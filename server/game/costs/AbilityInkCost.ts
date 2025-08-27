import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import type { ICardWithCostProperty } from '../core/card/propertyMixins/Cost';
import type { AbilityType } from '../core/Constants';
import type { CostAdjuster } from '../core/cost/CostAdjuster';
import { InkCost } from './InkCost';

/**
 * Represents a ink cost for triggering an ability.
 * Specifically should only be used for _ability costs_, not effects. E.g., is not used for In Debt to Crimson Dawn.  TODO: update here
 */
export class AbilityInkCost extends InkCost<Card> {
    public readonly isPlayCost = false;
    public readonly abilityType: AbilityType;

    public constructor(abilityType: AbilityType, resources: number = 0) {
        super(resources);

        this.abilityType = abilityType;
    }


    protected override getMatchingCostAdjusters(context: AbilityContext<ICardWithCostProperty>, ignoreExploit = false): CostAdjuster[] {
        // const matchingCostAdjusterProperties = {ignoreExploit, additionalCostAdjusters: this.getCostAdjustersFromAbility(context)};
        // return context.player.getMatchingCostAdjusters(context, matchingCostAdjusterProperties);
        return [];
    }

    public override getAdjustedCost(context: AbilityContext<ICardWithCostProperty>, ignoreExploit = false): number {
        // const runCostAdjustmentProperties = {ignoreExploit, additionalCostAdjusters: this.getCostAdjustersFromAbility(context)};
        // return context.player.getAdjustedPlayCardCost(this.resources, context, runCostAdjustmentProperties);

        return this.resources;
    }

    public override canPay(context: AbilityContext<ICardWithCostProperty>): boolean {
        // TODO: when moving into a location this is never colled, investigate why!
        if (!('printedCost' in context.source)) {
            return false;
        }

        return super.canPay(context);
    }
}
