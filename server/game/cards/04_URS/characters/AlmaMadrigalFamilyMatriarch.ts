import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TO THE TABLE When you play this character, you may search your deck for a Madrigal character card and reveal that card to all players. Shuffle your deck and put that card on top of it.
// flavor_text: Let's be clear, Abuela runs this show. —Mirabel

export default class AlmaMadrigalFamilyMatriarch extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '2_URS',
            internalName: 'alma madrigal_family matriarch',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[TO THE TABLE] When you play this character, you may search your deck for a Madrigal character card and reveal that card. Shuffle your deck and put that card on top.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Madrigal),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                shuffleWhenDone: true,
            }),
        });
    }
}
