import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Genie.) YOUR REWARD AWAITS Whenever you play a card, draw a card. FORBIDDEN TREASURE At the end of your turn, put all the cards in your hand on the bottom of your deck in any order.

export default class GenieWonderfulTrickster extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '61_AZS',
            internalName: 'genie_wonderful trickster',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[YOUR REWARD AWAITS] Whenever you play a card, draw a card.',
            when: {
                onCardPlayed: (event, context) =>
                    event.player === context.source.owner &&
                    event.card.controller === context.source.controller
            },
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });

        registrar.addTriggeredAbility({
            title: '[FORBIDDEN TREASURE] At the end of your turn, put all the cards in your hand on the bottom of your deck in any order.',
            when: {
                onRoundEnded: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck((context) => ({
                target: [...context.player.getCardsInZone(ZoneName.Hand)]
            }))
        });
    }
}
