import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Odd One Out\ When this character is banished, your other Seven Dwarfs characters get +2 until the start of your next turn.
// flavor_text: He's a real gem.

export default class DopeyAlwaysPlayful extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '6_ROF',
            internalName: 'dopey_always playful',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[Odd One Out] When this character is banished, your other Seven Dwarfs characters get +2 until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.player.getPlayCharacters({
                    condition: (c) => c !== context.source && c.hasSomeSubtype(Subtype.Seven_Dwarfs),
                }),
                targetPlayer: context.player,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 2,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}
