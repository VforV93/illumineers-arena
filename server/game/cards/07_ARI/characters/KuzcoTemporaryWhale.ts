import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DON'T YOU SAY A WORD Once during your turn, whenever a card is put into your inkwell, you may return chosen character, item, or location with cost 2 or less to their player's hand, then that player draws a card.

export default class KuzcoTemporaryWhale extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '45_ARI',
            internalName: 'kuzco_temporary whale',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DON\'T YOU SAY A WORD] Once during your turn, whenever a card is put into your inkwell, you may return chosen character, item, or location with cost 2 or less to their player\'s hand, then that player draws a card.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                [EventName.OnCardInked]: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Character, CardType.Item, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                cardCondition: (card) => card.hasCost() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'That player draws a card',
                immediateEffect: AbilityHelper.immediateEffects.draw({
                    target: ifYouDoContext.target?.controller,
                    amount: 1
                })
            })
        });
    }
}
