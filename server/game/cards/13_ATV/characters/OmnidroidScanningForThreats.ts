import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Factory Settings\ While this character has no damage, it gets +2 {S}.
// flavor_text: “All right, let's see who's gonna be facing <this> bad boy!” —Syndrome

export default class OmnidroidScanningForThreats extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '188_ATV',
            internalName: 'omnidroid_scanning for threats',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Factory Settings] While this character has no damage, it gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.damage === 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
