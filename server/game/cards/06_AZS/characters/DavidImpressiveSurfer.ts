import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DavidImpressiveSurfer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '8_AZS',
            internalName: 'david_impressive surfer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SHOWING OFF] While you have a character named Nani in play, this character gets +2 <STRENGTH>.',
            condition: (context) => context.player.hasSomePlayCharacter({ condition: (card) => card.title.toLowerCase() === 'nani' }),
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
