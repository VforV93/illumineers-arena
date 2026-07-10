import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Stick Together\ While you have 2 or more other Hunny characters in play, this character gets +2 {L}.
// flavor_text: Hunnymancy is a powerful magic, suitable only for the pure of heart.

export default class WinnieThePoohHunnyArchmage extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '40_ATV',
            internalName: 'winnie the pooh_hunny archmage',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Stick Together] While you have 2 or more other Hunny characters in play, this character gets +2 <LORE>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) =>
                context.source.controller.getPlayCharacters({
                    condition: (c) => c !== context.source && c.hasSomeSubtype(Subtype.Hunny),
                }).length >= 2,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 2, moveCost: 0, singerValue: 0 }),
        });
    }
}
