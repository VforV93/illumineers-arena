import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ENDURING LOVE When this character is banished, you may put this card into your inkwell facedown and exerted.
// flavor_text: Come my darling, homeward bound When all is lost, then all is found.

export default class IdunaCaringMother extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '147_URS',
            internalName: 'iduna_caring mother',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[ENDURING LOVE] When this character is banished, you may put this card into your inkwell facedown and exerted.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.inkCard(),
        });
    }
}
