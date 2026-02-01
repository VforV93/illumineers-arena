import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DonaldDuckFredHoneywell extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '93_WSP',
            internalName: 'donald duck_fred honeywell'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SPIRIT OF GIVING] Whenever you use the Boost ability of a character, you may put the top card of your deck under them facedown.',
            optional: true,
            when: {
                [EventName.OnBoostAbilityInitiated]: (event, context) =>
                    event.player === context.player &&
                    event.card.isCharacter()
            },
            immediateEffect: AbilityHelper.immediateEffects.putCardUnder((context) => ({
                target: context.event.card
            }))
        });

        registrar.addTriggeredAbility({
            title: '[WELL WISHES] During opponents\' turns, whenever one of your other characters is banished, you may draw a card for each card that was under them.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    context.game.actionPhaseActivePlayer === context.player.opponent &&
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.lastKnownInformation?.controller === context.player
            },
            immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({
                amount: context.event.lastKnownInformation?.numberOfCardsUnder ?? 0
            }))
        });
    }
}
