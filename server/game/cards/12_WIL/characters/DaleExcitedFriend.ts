import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Look What I Found\ While you have a character named Chip in play, this character gets +1 {L}.
// flavor_text: "Hey, Chip! Look what I found! Maybe we can use 'em for something."

export default class DaleExcitedFriend extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '4_WIL',
            internalName: 'dale_excited friend',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Look What I Found] While you have a character named Chip in play, this character gets +1 <LORE>.',
            condition: (context) => context.source.controller.hasCardInPlayWithTitle('Chip', CardType.Character),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
        });
    }
}
