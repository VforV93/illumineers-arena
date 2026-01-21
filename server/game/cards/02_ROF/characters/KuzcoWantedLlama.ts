import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KuzcoWantedLlama extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '45_ROF',
            internalName: 'kuzco_wanted llama'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[OK, WHERE AM I?] When this character is banished, you may draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}
