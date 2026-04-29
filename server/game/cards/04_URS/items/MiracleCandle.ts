import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: ABUELA'S GIFT Banish this item — If you have 3 or more characters in play, gain 2 lore and remove up to 2 damage from chosen location.

export default class MiracleCandle extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '31_URS',
            internalName: 'miracle candle',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[ABUELA\'S GIFT] Banish this item — If you have 3 or more characters in play, gain 2 lore and remove up to 2 damage from chosen location.',
            cost: [AbilityHelper.costs.defeatSelf()],
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters().length >= 3,
                onTrue: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
                    AbilityHelper.immediateEffects.distributeHealingAmong(() => ({
                        amountToDistribute: 2,
                        maxPerTarget: 2,
                        maxTargets: 1,
                        canChooseNoTargets: true,
                        isRemoving: true,
                        controller: RelativePlayer.Self,
                        zoneFilter: ZoneName.Location,
                        cardCondition: (card) => card.isLocation(),
                    })),
                ]),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
