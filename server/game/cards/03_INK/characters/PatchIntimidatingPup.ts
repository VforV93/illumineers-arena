import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: BARK — Chosen character gets -2 until the start of your next turn.
// flavor_text: Just like Thunderbolt, he'll stand up to any bad guy.

export default class PatchIntimidatingPup extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '14_INK',
            internalName: 'patch_intimidating pup',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[BARK] <EXERT> — Chosen character gets -2 until the start of your next turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.player,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
            },
        });
    }
}
