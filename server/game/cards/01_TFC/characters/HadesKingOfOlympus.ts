import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 6 (You may pay 6 to play this on top of one of your characters named Hades.) SINISTER PLOT This character gets +1 for each other Villain character you have in play.
// flavor_text: Oh hey, I'm gonna need new business cards.

export default class HadesKingOfOlympus extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '5_TFC',
            internalName: 'hades_king of olympus',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SINISTER PLOT] This character gets +1 <STRENGTH> for each other Villain character you have in play.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => {
                const villainCount = context.source.controller.getPlayCharacters({
                    condition: (c) => c !== context.source && c.hasSomeSubtype(Subtype.Villain),
                }).length;
                return {
                    strength: villainCount,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                };
            }),
        });
    }
}
