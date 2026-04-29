import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: There's Trouble A-Brewin'\ Your other Seven Dwarfs characters get +1.
// flavor_text: Sour as a green gooseberry!

export default class GrumpyBadTempered extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '10_ROF',
            internalName: 'grumpy_bad-tempered',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[THERE\'S TROUBLE A-BREWIN\'] Your other Seven Dwarfs characters get +1 <STRENGTH>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card !== context.source &&
                card.controller === context.source.controller &&
                card.hasSomeSubtype(Subtype.Seven_Dwarfs),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
