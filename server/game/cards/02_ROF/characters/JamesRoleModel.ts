import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: NEVER, EVER LOSE SIGHT When this character is banished, you may put this card into your inkwell facedown and exerted.

export default class JamesRoleModel extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '150_ROF',
            internalName: 'james_role model',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[NEVER, EVER LOSE SIGHT] When this character is banished, you may put this card into your inkwell facedown and exerted.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.inkCard(),
        });
    }
}
