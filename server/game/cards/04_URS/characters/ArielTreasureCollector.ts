import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Ward (Opponents can't choose this character except to challenge.) THE GIRL WHO HAS EVERYTHING While you have more items in play than each opponent, this character gets +2.
// Ward is handled via the keywords array in the card JSON.

export default class ArielTreasureCollector extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '139_URS',
            internalName: 'ariel_treasure collector',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[THE GIRL WHO HAS EVERYTHING] While you have more items in play than each opponent, this character gets +2 <STRENGTH>.',
            condition: (context) =>
                context.source.controller.getPlayItems().length >
                context.source.controller.opponent.getPlayItems().length,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
