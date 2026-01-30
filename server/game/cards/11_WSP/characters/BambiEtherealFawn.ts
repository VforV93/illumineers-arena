import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BambiEtherealFawn extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '24_WSP',
            internalName: 'bambi_ethereal fawn'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[COME SEE!] During your turn, whenever this character exerts, reveal a number of cards from the top of your deck equal to the number of cards under him. Put all revealed character cards into your hand. Put the rest on the bottom of your deck in any order.',
            when: {
                [EventName.OnCardExerted]: (event, context) =>
                    event.card === context.source &&
                    context.game.actionPhaseActivePlayer === context.source.owner &&
                    context.source.numberOfCardsUnder() > 0
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const topCards = context.player.getTopCardsOfDeck(context.source.numberOfCardsUnder());
                return [
                    AbilityHelper.immediateEffects.reveal({
                        target: topCards,
                        promptedPlayer: RelativePlayer.Opponent,
                    }),
                    AbilityHelper.immediateEffects.reveal({
                        target: topCards,
                        useDisplayPrompt: true,
                        promptedPlayer: RelativePlayer.Self,
                    }),
                    AbilityHelper.immediateEffects.moveSpecificCard({
                        target: topCards.filter((card) => card.isCharacter()),
                    }),
                    AbilityHelper.immediateEffects.moveToBottomOfDeck({
                        target: topCards.filter((card) => !card.isCharacter()),
                    })
                ];
            })
        });
    }
}
