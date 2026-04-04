import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MerlinCleverClairvoyant extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '67_ARI',
            internalName: 'merlin_clever clairvoyant',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[PRESTIDIGITONIUM] Whenever this character quests, name a card, then reveal the top card of your deck. If it\'s the named card, put it into your inkwell facedown and exerted. Otherwise, put it on the top of your deck.',
            targetResolver: {
                mode: TargetMode.DropdownList,
                activePromptTitle: 'Name a card',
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
                                AbilityHelper.immediateEffects.inkCard({ target: topCard })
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
