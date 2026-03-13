import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { GainLoreType, Subtype } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class SearchForClues extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '26_WHI',
            internalName: 'search for clues',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'The player or players with the most cards in their hands choose and discard 2 cards. If you have a Detective character in play, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => {
                const selfHandSize = context.player.hand.length;
                const opponentHandSize = context.player.opponent.hand.length;
                const maxHandSize = Math.max(selfHandSize, opponentHandSize);
                const targets: any[] = [];
                if (selfHandSize === maxHandSize) {
                    targets.push(context.player);
                }
                if (opponentHandSize === maxHandSize) {
                    targets.push(context.player.opponent);
                }
                return {
                    condition: () => true,
                    onTrue: AbilityHelper.immediateEffects.discardCardsFromOwnHand(() => ({
                        target: targets,
                        amount: 2
                    }))
                };
            }),
            then: (context) => ({
                title: 'If you have a Detective character in play, gain 1 lore.',
                thenCondition: () => context.player.hasSomePlayCharacter({
                    condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Detective)
                }),
                immediateEffect: AbilityHelper.immediateEffects.gainLore({
                    loreAmount: 1,
                    type: GainLoreType.Other
                })
            })
        });
    }
}
