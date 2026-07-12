import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Multipurpose Tool\ When you play this character, if you have a character card named Panic in your discard, gain 2 lore.
// flavor_text: "Hey, you were right—this <is> fun!" —Pain

export default class PainRunningWithScissors extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '48_ATV',
            internalName: 'pain_running with scissors',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Multipurpose Tool] When you play this character, if you have a character card named Panic in your discard, gain 2 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.player.getDiscardCards({ condition: (c) => c.isCharacter() && c.hasName('Panic') }).length > 0,
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            }),
        });
    }
}
