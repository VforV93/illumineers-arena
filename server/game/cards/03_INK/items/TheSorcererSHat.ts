import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { RelativePlayer, TargetMode } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: INCREDIBLE ENERGY {E}, 1 {I} — Name a card, then reveal the top card of your deck. If it's the named card, put that card into your hand. Otherwise, put it on the top of your deck.
// flavor_text: Minnie approached it cautiously. Whoever had placed it here might have prepared traps.

export default class TheSorcererSHat extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '65_INK',
            internalName: 'the sorcerer\'s hat',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[INCREDIBLE ENERGY] <EXERT>, 1 <INK_COST> — Name a card, then reveal the top card of your deck. If it\'s the named card, put that card into your hand. Otherwise, put it on the top of your deck.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(1)],
            targetResolver: {
                mode: TargetMode.DropdownList,
                activePromptTitle: 'Name a card',
                options: (context) => {
                    const names = new Set<string>();
                    for (const card of context.game.allCards) {
                        names.add(card.titleAndSubtitle);
                    }
                    return Array.from(names).sort();
                },
            },
            then: (thenContext) => {
                const namedCard = thenContext.select;
                const topCard = thenContext.player.getTopCardOfDeck();

                return {
                    title: 'Reveal the top card of your deck.',
                    thenCondition: () => topCard != null,
                    immediateEffect: AbilityHelper.immediateEffects.sequential(() => {
                        const revealEffect = AbilityHelper.immediateEffects.reveal({
                            target: topCard,
                            promptedPlayer: RelativePlayer.Opponent,
                            activePromptTitle: 'Top card revealed',
                        });

                        if (topCard && topCard.titleAndSubtitle === namedCard) {
                            return [
                                revealEffect,
                                AbilityHelper.immediateEffects.moveSpecificCard({ target: topCard }),
                            ];
                        }

                        return [
                            revealEffect,
                            AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                        ];
                    }),
                };
            },
        });
    }
}
