import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: SYMBOL OF POWER Banish this item — Chosen character gets +1 this turn for each card in your hand.
// flavor_text: Just imagine all this power in the wrong hands... —Ursula

export default class TritonSTrident extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '66_URS',
            internalName: 'triton\'s trident',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SYMBOL OF POWER] Banish this item — Chosen character gets +1 this turn for each card in your hand.',
            cost: [AbilityHelper.costs.defeatSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: context.player.hand.length,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0,
                    }),
                })),
            },
        });
    }
}
