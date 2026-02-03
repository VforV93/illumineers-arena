import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GenieOfTheLamp extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '76_FAB',
            internalName: 'genie_of the lamp',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[LET\'S MAKE SOME MAGIC] While this character is exerted, your other characters get +2<STRENGTH>.',
            condition: (context) => context.source.exerted,
            matchTarget: (card, context) => card.isCharacter() && card.owner === context.source.owner && card !== context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
