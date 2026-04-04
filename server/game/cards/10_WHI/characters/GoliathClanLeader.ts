import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityPermission, AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GoliathClanLeader extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '173_WHI',
            internalName: 'goliath_clan leader'
        };
    }


    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DUSK TO DAWN] At the end of each player\'s turn, if they have more than 2 cards in their hand, they choose and discard cards until they have 2. If they have fewer than 2 cards in their hand, they draw until they have 2.',
            when: {
                onRoundEnded: (event, context) => {
                    return true;
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => {
                    return context.game.actionPhaseActivePlayer.hand.length <= 2;
                },
                onTrue: AbilityHelper.immediateEffects.draw((context) => ({
                    target: context.game.actionPhaseActivePlayer,
                    amount: Math.max(0, 2 - context.game.actionPhaseActivePlayer.hand.length)
                })),
                onFalse: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.game.actionPhaseActivePlayer,
                    amount: (player) => Math.max(0, player.hand.length - 2)
                }))
            })
        });

        registrar.addConstantAbility({
            title: '[STONE BY DAY] If you have 3 or more cards in your hand, this character can\'t ready.',
            condition: (context) => context.source.owner.hand.length >= 3 && !context.source.owner.hasPermission(AbilityPermission.IgnoreStoneByDay),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.Ready
            })
        });
    }
}