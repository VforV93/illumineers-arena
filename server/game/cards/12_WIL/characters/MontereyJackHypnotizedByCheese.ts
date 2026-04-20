import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Break the Trance\ This character can't quest unless you have a character with 4 {W} or more in play.
// flavor_text: "When there's a hint of cheddar in the air, somethin' inside me snaps."

export default class MontereyJackHypnotizedByCheese extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '12_WIL',
            internalName: 'monterey jack_hypnotized by cheese',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Break the Trance] This character can\'t quest unless you have a character with 4 <WILLPOWER> or more in play.',
            condition: (context) =>
                context.source.controller.getPlayCharacters({
                    condition: (c) => c.isCharacter() && c.getWillpower() >= 4,
                }).length === 0,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
        });
    }
}
