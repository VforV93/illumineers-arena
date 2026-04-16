import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your characters named Mr. Incredible.) \Always United\ This character gets +2 {S} for each other character you have in play. \Let's Do This!\ Whenever one of your Super characters challenges another character, draw a card.

export default class MrIncredibleSuperStrong extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '127_WIL',
            internalName: 'mr. incredible_super strong',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Always United] This character gets +2 <STRENGTH> for each other character you have in play.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => {
                const otherCharacters = context.player.getPlayCharacters({ condition: (c) => c !== context.source });
                return {
                    strength: otherCharacters.length * 2,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                };
            }),
        });

        registrar.addTriggeredAbility({
            title: '[Let\'s Do This!] Whenever one of your Super characters challenges another character, draw a card.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker.owner === context.source.owner &&
                    event.attack.attacker.hasSomeSubtype(Subtype.Super) &&
                    event.attack.targets.some((t) => t.isCharacter()),
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}
