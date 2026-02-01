import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GigiBestInSnow extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '189_WSP',
            internalName: 'gigi_best in snow',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SO PRETTY] While this character has no damage, she gets +2<STRENGTH>.',
            condition: (context) => context.source.damage === 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
