import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MinnieMouseDaringDefender extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '6_JAF',
            internalName: 'minnie mouse_daring defender'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[TRUE VALOR] This character gets +1 <STRENGTH> for each 1 damage on her.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((card) => ({
                strength: card.damage,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            }))
        });
    }
}
