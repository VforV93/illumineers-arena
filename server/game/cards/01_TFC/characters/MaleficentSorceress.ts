import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CAST MY SPELL! When you play this character, you may draw a card.
// flavor_text: You dare challenge <me>? Fool, my magic is more powerful than you could possibly imagine!

export default class MaleficentSorceress extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '49_TFC',
            internalName: 'maleficent_sorceress',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[CAST MY SPELL!] When you play this character, you may draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw(),
        });
    }
}
