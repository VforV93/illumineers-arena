// rules_text: Ward GATHERER OF THE WICKED When you play this character, look at the top 3 cards of your deck. You may reveal any number of character cards named The Queen and put them into your hand. Put the rest on the bottom of your deck in any order.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TheQueenCrownOfTheCouncil extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '148_SSK',
            internalName: 'the queen_crown of the council',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[GATHERER OF THE WICKED] When you play this character, look at the top 3 cards of your deck. You may reveal any number of character cards named The Queen and put them into your hand. Put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 3,
                searchCount: 3,
                cardCondition: (card) => card.isCharacter() && card.title.toLowerCase() === 'the queen',
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                orderRemainingCards: true,
            })
        });
    }
}
