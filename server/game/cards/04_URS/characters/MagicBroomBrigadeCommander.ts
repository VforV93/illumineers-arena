import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Resist +1 (Damage dealt to this character is reduced by 1.) ARMY OF BROOMS This character gets +2 for each other character named Magic Broom you have in play.

export default class MagicBroomBrigadeCommander extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '186_URS',
            internalName: 'magic broom_brigade commander',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[ARMY OF BROOMS] This character gets +2 <STRENGTH> for each other character named Magic Broom you have in play.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => {
                const broomCount = context.source.controller.getPlayCharacters({
                    condition: (c) => c !== context.source && c.hasName('Magic Broom'),
                }).length;
                return {
                    strength: broomCount * 2,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                };
            }),
        });
    }
}
