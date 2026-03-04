// rules_text: EXCEPTIONAL POWER When you play this character, exert all opposing characters.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AnnaMysticalMajesty extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '46_SSK',
            internalName: 'anna_mystical majesty',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[EXCEPTIONAL POWER] When you play this character, exert all opposing characters.',
            immediateEffect: AbilityHelper.immediateEffects.exert((context) => ({
                target: context.player.opponent.getPlayCharacters(),
            })),
        });
    }
}
