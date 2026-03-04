// rules_text: Shift 5 OVERDEVELOPED BRAIN When you play this character, if you used Shift to play him, you may search your deck for any card, put that card into your hand, then shuffle your deck.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { StandardTriggeredAbilityType, TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MerlinIntellectualVisionary extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '159_SSK',
            internalName: 'merlin_intellectual visionary',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[OVERDEVELOPED BRAIN] When you play this character, if you used Shift to play him, you may search your deck for any card, put that card into your hand, then shuffle your deck.',
            when: {
                [StandardTriggeredAbilityType.WhenPlayedUsingShift]: true
            },
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: false,
                selectCount: 1,
                searchCount: -1,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard()
            })
        });
    }
}
