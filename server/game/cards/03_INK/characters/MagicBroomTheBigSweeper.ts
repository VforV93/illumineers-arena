import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CLEAN SWEEP While this character is at a location, it gets +2.
// flavor_text: Super-sized tidiness.

export default class MagicBroomTheBigSweeper extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '46_INK',
            internalName: 'magic broom_the big sweeper',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[CLEAN SWEEP] While this character is at a location, it gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.isInAnyLocation(),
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
