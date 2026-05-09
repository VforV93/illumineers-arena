import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype, TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JudyHoppsUncoveringClues extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '156_WHI',
            internalName: 'judy hopps_uncovering clues'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        // THOROUGH INVESTIGATION is one printed ability with two trigger conditions. Display it as a single
        // panel entry; the two registered triggers below carry the actual mechanics and are hidden
        // from the panel via `hideFromPanel: true`.
        this.addPrintedTextAbility({
            name: '[THOROUGH INVESTIGATION]',
            text: 'When you play this character and whenever she quests, look at the top 3 cards of your deck. You may reveal a Detective character card and put it into your hand. Put the rest on the bottom of your deck in any order.'
        });

        registrar.addWhenPlayedAbility({
            title: '[THOROUGH INVESTIGATION] When you play this character, look at the top 3 cards of your deck. You may reveal a Detective character card and put it into your hand. Put the rest on the bottom of your deck in any order.',
            hideFromPanel: true,
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                searchCount: 3,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Detective),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                orderRemainingCards: true,
            })
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[THOROUGH INVESTIGATION] Whenever she quests, look at the top 3 cards of your deck. You may reveal a Detective character card and put it into your hand. Put the rest on the bottom of your deck in any order.',
            hideFromPanel: true,
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                searchCount: 3,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Detective),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                orderRemainingCards: true,
            })
        });
    }
}
