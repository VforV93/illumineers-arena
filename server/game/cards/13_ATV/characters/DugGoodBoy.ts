import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Fetch!\ When you play this character, if you have an item in play, draw a card.
// flavor_text: “A ball! Oh boy, oh boy, a ball!”

export default class DugGoodBoy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '144_ATV',
            internalName: 'dug_good boy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Fetch!] When you play this character, if you have an item in play, draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayItems().length > 0,
                onTrue: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
