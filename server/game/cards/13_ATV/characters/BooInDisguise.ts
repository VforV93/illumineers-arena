import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \You're Safe Now\ While you have an exerted character named Sulley in play, this character can't be challenged.
// flavor_text: "Sullivan's cousin's sister's daughter is a real go-getter. Lots of potential.” —Henry J. Waternoose III

export default class BooInDisguise extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '19_ATV',
            internalName: 'boo_in disguise',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[You\'re Safe Now] While you have an exerted character named Sulley in play, this character can\'t be challenged.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.hasSomePlayCharacter({ condition: (c) => c.hasName('Sulley') && c.isCharacter() && c.exerted }),
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.BeAttacked }),
        });
    }
}
