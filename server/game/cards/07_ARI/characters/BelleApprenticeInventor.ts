import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { IPlayCardActionOverrides } from '../../../core/card/baseClasses/PlayableCard';
import type { IPlayCardActionProperties, PlayCardAction } from '../../../core/ability/PlayCardAction';
import AbilityHelper from '../../../AbilityHelper';
import { CardType, RelativePlayer, PlayType, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import * as CostAdjusterFactory from '../../../core/cost/CostAdjusterFactory';

// rules_text: I'VE HAD IT! <EXERT>, 2 <INK_COST>, Banish 2 of your items — Deal 5 damage to chosen character.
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

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        // I'VE HAD IT! ability is not yet implemented
    }
}
