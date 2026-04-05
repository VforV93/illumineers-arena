import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JafarLampThief extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '41_INK',
            internalName: 'jafar_lamp thief',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[I AM YOUR MASTER NOW] When you play this character, look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                searchCount: 2,
                selectCount: 1,
                targetMode: TargetMode.Single,
                revealSelected: false,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({})
            })
        });
    }
}
