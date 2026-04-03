import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { TargetMode } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class BlastFromYourPast extends SongCard {
    protected override getImplementationId() {
        return {
            id: '28_SSK',
            internalName: 'blast from your past',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Name a card. Return all character cards with that name from your discard to your hand.',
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
                const matchingCards = thenContext.player.getDiscardCards({
                    condition: (card) => card.isCharacter() && card.titleAndSubtitle === namedCard
                });

                return {
                    title: `Return all copies of ${namedCard} from discard to hand.`,
                    thenCondition: () => matchingCards.length > 0,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand({
                        target: matchingCards
                    })
                };
            }
        });
    }
}
