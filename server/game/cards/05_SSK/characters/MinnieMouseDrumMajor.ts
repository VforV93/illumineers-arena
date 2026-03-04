// rules_text: PARADE ORDER When you play this character, if you used Shift to play her, you may search your deck for a character card and reveal that card to all players. Shuffle your deck and put that card on top of it.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { StandardTriggeredAbilityType, TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MinnieMouseDrumMajor extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '15_SSK',
            internalName: 'minnie mouse_drum major',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[PARADE ORDER] When you play this character, if you used Shift to play her, you may search your deck for a character card and reveal that card to all players. Shuffle your deck and put that card on top of it.',
            when: {
                [StandardTriggeredAbilityType.WhenPlayedUsingShift]: true,
            },
            immediateEffect: AbilityHelper.immediateEffects.deckSearch((context) => ({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                searchCount: -1,
                cardCondition: (card) => card.isCharacter(),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.sequential([AbilityHelper.immediateEffects.shuffleDeck({ target: context.player }), AbilityHelper.immediateEffects.moveToTopOfDeck({})])
            })),
        });
    }
}
