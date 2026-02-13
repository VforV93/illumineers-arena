import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class LiShangNewlyPromoted extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '133_ARI',
            internalName: 'li shang_newly promoted',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I WON\'T LET YOU DOWN] This character can challenge ready characters.',
            ongoingEffect: AbilityHelper.ongoingEffects.canAttackReadyCharacters()
        });

        registrar.addConstantAbility({
            title: '[ENORMOUS RESPONSIBILITY] While this character has damage, he gets +2 <STRENGTH>.',
            condition: (context) => (context.source.damage ?? 0) > 0,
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
