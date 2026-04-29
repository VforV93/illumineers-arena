import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \SHADAAP!\ While this character has no damage, he gets +3 {S}.
// flavor_text: "Listen here, you no good, dirty cat. We had a deal! Yeah, a deal, see? And you gotta honor it!"

export default class RatCaponeRodentGangster extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '183_WIL',
            internalName: 'rat capone_rodent gangster',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SHADAAP!] While this character has no damage, he gets +3 <STRENGTH>.',
            condition: (context) => context.source.damage === 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 3, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
