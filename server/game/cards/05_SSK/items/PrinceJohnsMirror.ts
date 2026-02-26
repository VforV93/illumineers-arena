// rules_text: YOU LOOK REGAL If you have a character named Prince John in play, you pay 1 less to play this item. A FEELING OF POWER At the end of each opponent's turn, if they have more than 3 cards in their hand, they discard until they have 3 cards in their hand.

import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class PrinceJohnsMirror extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '98_SSK',
            internalName: 'prince john\'s mirror',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[YOU LOOK REGAL] If you have a character named Prince John in play, you pay 1 less to play this item.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Prince John', CardType.Character),
            amount: 1,
        });

        registrar.addTriggeredAbility({
            title: '[A FEELING OF POWER] At the end of each opponent\'s turn, if they have more than 3 cards in their hand, they discard until they have 3 cards in their hand.',
            when: {
                onRoundEnded: (_event, context) => {
                    return context.game.actionPhaseActivePlayer === context.source.owner.opponent;
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.hand.length > 3,
                onTrue: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player.opponent,
                    amount: (player) => Math.max(0, player.hand.length - 3)
                })),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
