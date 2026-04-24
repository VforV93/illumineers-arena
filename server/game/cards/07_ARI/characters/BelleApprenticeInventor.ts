import { CharacterCard } from '../../../core/card/CharacterCard';
import type { IPlayCardActionOverrides } from '../../../core/card/baseClasses/PlayableCard';
import type { IPlayCardActionProperties, PlayCardAction } from '../../../core/ability/PlayCardAction';
import AbilityHelper from '../../../AbilityHelper';
import { CardType, RelativePlayer, PlayType, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import * as CostAdjusterFactory from '../../../core/cost/CostAdjusterFactory';

export default class BelleApprenticeInventor extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '159_ARI',
            internalName: 'belle_apprentice inventor',
        };
    }

    private static generateAlternatePlayProperties(
        card: BelleApprenticeInventor,
        propertyOverrides: IPlayCardActionOverrides = null
    ): IPlayCardActionProperties {
        const banishItemCost = AbilityHelper.costs.defeat(
            { zoneFilter: ZoneName.Item, controller: RelativePlayer.Self },
            `Choose a ${CardType.Item} to banish`
        );
        return {
            playType: PlayType.PlayFromHand,
            title: '[WHAT A MESS] Banish chosen item of yours to play this character for free.',
            costAdjusters: [CostAdjusterFactory.create(card.game, card, { costAdjustType: CostAdjustType.Free })],
            additionalCosts: [banishItemCost],
            ...propertyOverrides,
        };
    }

    public override getPlayCardActions(propertyOverrides: IPlayCardActionOverrides = null): PlayCardAction[] {
        const actions = super.getPlayCardActions(propertyOverrides);
        if (this.zoneName === ZoneName.Hand) {
            actions.push(
                this.buildPlayCardAction(
                    BelleApprenticeInventor.generateAlternatePlayProperties(this, propertyOverrides)
                )
            );
        }
        return actions;
    }
}
