import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Gift of the Hive\ Once during your turn, you may pay 1 {I} to give chosen character of yours the Hunny classification until the start of your next turn. \Spell of Swiftness\ {E}, 2 {I} — Chosen Hunny character of yours gains <Evasive> until the start of your next turn.

export default class MagicalHunnyStaff extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '71_ATV',
            internalName: 'magical hunny staff',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[Gift of the Hive] Once during your turn, you may pay 1 <INK_COST> to give chosen character of yours the Hunny classification until the start of your next turn.',
            limit: this.game.abilityLimit.perRound(1),
            cost: [AbilityHelper.costs.abilityActivationResourceCost(1)],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                    effect: AbilityHelper.ongoingEffects.gainSubtype(Subtype.Hunny),
                }),
            },
        });

        registrar.addActionAbility({
            title: '[Spell of Swiftness] <EXERT>, 2 <INK_COST> — Chosen Hunny character of yours gains Evasive until the start of your next turn.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(2)],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Hunny),
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                    effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
                }),
            },
        });
    }
}
