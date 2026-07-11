import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Always with You\ When this character is banished, you may put this card into your inkwell facedown and exerted.

export default class EllieFredricksenAdventurePartner extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '149_ATV',
            internalName: 'ellie fredricksen_adventure partner',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[Always with You] When this character is banished, you may put this card into your inkwell facedown and exerted.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.inkCard(),
        });
    }
}
