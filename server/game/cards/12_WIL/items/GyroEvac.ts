import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, GainLoreType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Take Her Up\ {E}, 1 {I} — Chosen character of yours gains <Evasive> until the start of your next turn. (Only characters with Evasive can challenge them.) \Crash Landing\ {E}, Banish this item — Each player loses 2 lore.

export default class GyroEvac extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '100_WIL',
            internalName: 'gyro-evac',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[Take Her Up] <EXERT>, 1 <INK_COST> — Chosen character of yours gains Evasive until the start of your next turn.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(1)],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    targetPlayer: context.player,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive }),
                })),
            },
        });

        registrar.addActionAbility({
            title: '[Crash Landing] <EXERT>, Banish this item — Each player loses 2 lore.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.defeatSelf()],
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.gainLore({ target: context.player, loreAmount: -2, type: GainLoreType.Other }),
                AbilityHelper.immediateEffects.gainLore({ target: context.player.opponent, loreAmount: -2, type: GainLoreType.Other }),
            ]),
        });
    }
}
