import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: YOU'RE BEGINNING TO IRK ME While this character has no damage, he gains Resist +2. (Damage dealt to them is reduced by 2.)
// flavor_text: Everything is positioning nicely.

export default class DrCalicoGreenEyedMan extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '181_ARI',
            internalName: 'dr. calico_green-eyed man',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[YOU\'RE BEGINNING TO IRK ME] While this character has no damage, he gains Resist +2.',
            condition: (context) => context.source.damage === 0,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 })
        });
    }
}
