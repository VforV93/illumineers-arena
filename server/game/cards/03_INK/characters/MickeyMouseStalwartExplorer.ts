import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LET'S TAKE A LOOK This character gets +1 for each location you have in play.
// flavor_text: Mickey knew just where to start searching for the Sorcerer's Hat, but he didn't expect it to be guarded.

export default class MickeyMouseStalwartExplorer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '181_INK',
            internalName: 'mickey mouse_stalwart explorer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[LET\'S TAKE A LOOK] This character gets +1 <STRENGTH> for each location you have in play.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => ({
                strength: context.source.controller.getPlayLocations().length,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            })),
        });
    }
}
