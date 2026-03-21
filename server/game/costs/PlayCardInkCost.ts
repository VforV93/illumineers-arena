import type { AbilityContext } from '../core/ability/AbilityContext';
import type { PlayType } from '../core/Constants';
import * as Contract from '../core/utils/Contract.js';
import type { CostAdjuster } from '../core/cost/CostAdjuster';
import type { ICardWithCostProperty } from '../core/card/propertyMixins/Cost';
import { InkCost } from './InkCost.js';
import type { CostAdjustStage } from '../core/cost/CostInterfaces';
import * as CostHelpers from '../core/cost/CostHelpers';

/**
 * Represents the ink cost of playing a card from hand.
 * Extends InkCost to also include cost adjusters attached to the play ability itself
 * (e.g. a Free adjuster on an alternate play action).
 */
export class PlayCardInkCost extends InkCost<ICardWithCostProperty> {
    public readonly isPlayCost = true;
    public readonly playType: PlayType;

    public constructor(playType: PlayType, resources: number = 0) {
        super(resources);
        this.playType = playType;
    }

    public override canPay(context: AbilityContext<ICardWithCostProperty>): boolean {
        if (!('printedCost' in context.source)) {
            return false;
        }
        return super.canPay(context);
    }

    /**
     * Extends the base adjuster collection with any adjusters attached directly to
     * the play ability (e.g. costAdjusters on an alternate play action).
     */
    protected override getCostAdjustersByStage(context: AbilityContext<ICardWithCostProperty>): Map<CostAdjustStage, CostAdjuster[]> {
        const byStage = super.getCostAdjustersByStage(context);
        for (const adjuster of this.getCostAdjustersFromAbility(context)) {
            byStage.get(adjuster.costAdjustStage)?.push(adjuster);
        }
        return byStage;
    }

    /** Gets any cost adjusters that are coming from the play ability itself (e.g. alternate play actions). */
    protected getCostAdjustersFromAbility(context: AbilityContext<ICardWithCostProperty>): CostAdjuster[] {
        Contract.assertTrue(context.ability.isPlayCardAbility());
        return context.ability.costAdjusters;
    }
}
