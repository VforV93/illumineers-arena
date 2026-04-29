import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HIVE MIND This character gets +1 {S} for each other character you have in play.
// flavor_text: Cy-Bugs are like a virus. They don't know they're in a game. —Calhoun

export default class CyBugInvasiveEnemy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '127_ARI',
            internalName: 'cy-bug_invasive enemy',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[HIVE MIND] This character gets +1 <STRENGTH> for each other character you have in play.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => {
                const otherCharacters = context.player.getPlayCharacters({ condition: (c) => c !== context.source });
                const bonus = otherCharacters.length;
                return {
                    strength: bonus,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0
                };
            })
        });
    }
}
