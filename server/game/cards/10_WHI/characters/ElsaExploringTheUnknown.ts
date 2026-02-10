import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class ElsaExploringTheUnknown extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '45_WHI',
            internalName: 'elsa_exploring the unknown',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[CLOSER LOOK] When you play this character, you may draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}
