import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Drawing Strength\ Your Floodborn characters get +1 {S}.
// flavor_text: "Of course the vine would copy me. Look at him! He's almost as handsome as I am." —Gaston

export default class GastonCreatedByTheVine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '115_ATV',
            internalName: 'gaston_created by the vine',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Drawing Strength] Your Floodborn characters get +1 <STRENGTH>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeSubtype(Subtype.Floodborn),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
