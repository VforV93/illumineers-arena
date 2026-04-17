import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Unsatisfied Customers\ Whenever this character is challenged, each opponent loses 1 lore.
// flavor_text: "This is the perfect place to set up shop! That vine adds just the right rustic feel."

export default class TheWitchWilyWoodcarver extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '74_WIL',
            internalName: 'the witch_wily woodcarver',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Unsatisfied Customers] Whenever this character is challenged, each opponent loses 1 <LORE>.',
            when: { onAttackDeclared: (event, context) => event.attack.targets.some((t) => t === context.source) },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: -1,
                type: GainLoreType.Other,
                target: context.player.opponent,
            })),
        });
    }
}
