import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Luminous Shelter\ When you play this character, your other characters gain <Resist> +1 until the start of your next turn. (Damage dealt to them is reduced by 1.)
// flavor_text: "While you two finish up, I'll add protective charms. Pink, of course."

export default class FloraStrongWilledFairy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '141_WIL',
            internalName: 'flora_strong-willed fairy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Luminous Shelter] When you play this character, your other characters gain Resist +1 until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) => ({
                target: ctx.player.getPlayCharacters({ condition: (card) => card !== ctx.source }),
                targetPlayer: ctx.player,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
            })),
        });
    }
}
