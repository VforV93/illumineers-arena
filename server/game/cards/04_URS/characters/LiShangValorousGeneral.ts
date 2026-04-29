import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift: Discard a character card (You may discard a character card to play this on top of one of your characters named Li Shang.) LEAD THE CHARGE Your characters with 4 or more strength get +1.
// Shift alternate cost is handled via the card JSON keywords/shift data.

export default class LiShangValorousGeneral extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '112_URS',
            internalName: 'li shang_valorous general',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[LEAD THE CHARGE] Your characters with 4 or more strength get +1 <STRENGTH>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card !== context.source &&
                card.getStrength() >= 4,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
