import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Make 'Em Laugh\ When you play this character, you may pay 2 {I} to give chosen character +1 {L} this turn.

export default class MikeWazowskiWellRoundedEntertainer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '21_ATV',
            internalName: 'mike wazowski_well-rounded entertainer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Make \'Em Laugh] When you play this character, you may pay 2 <INK_COST> to give chosen character +1 <LORE> this turn.',
            optional: true,
            cost: AbilityHelper.costs.abilityActivationResourceCost(2),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
                })),
            },
        });
    }
}
