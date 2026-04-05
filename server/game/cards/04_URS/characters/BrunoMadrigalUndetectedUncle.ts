import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, RelativePlayer, TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BrunoMadrigalUndetectedUncle extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '39_URS',
            internalName: 'bruno madrigal_undetected uncle',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[YOU JUST HAVE TO SEE IT] <EXERT> — Name a card, then reveal the top card of your deck. If it\'s the named card, put that card into your hand and gain 3 lore. Otherwise, put it on the top of your deck.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                mode: TargetMode.DropdownList,
                activePromptTitle: 'Name a card to reveal the top card of your deck, if it\'s the named card, put that card into your hand and gain 3 lore. Otherwise, put it on the top of your deck.',
                options: (context) => {
                    const names = new Set<string>();
                    for (const card of context.game.allCards) {
                        names.add(card.titleAndSubtitle);
                    }
                    return Array.from(names).sort();
                }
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
                            activePromptTitle: 'Top card revealed'
                        });

                        if (topCard && topCard.titleAndSubtitle === namedCard) {
                            return [
                                revealEffect,
                                AbilityHelper.immediateEffects.moveSpecificCard({ target: topCard }),
                                AbilityHelper.immediateEffects.gainLore({ loreAmount: 3, type: GainLoreType.Other })
                            ];
                        }

                        return [
                            revealEffect,
                            AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
                        ];
                    })
                };
            }
        });
    }
}
