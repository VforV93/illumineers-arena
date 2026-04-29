import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { AbilityRestriction, CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: CLANG! Banish this item — Chosen character can't challenge during their next turn.
// flavor_text: It's a fine piece of cookware, but as a weapon it's truly stunning.

export default class FryingPan extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '202_TFC',
            internalName: 'frying pan',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[CLANG!] Banish this item — Chosen character can\'t challenge during their next turn.',
            cost: [AbilityHelper.costs.defeatSelf()],
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect({
                    title: 'Can\'t challenge during their next turn.',
                    when: {
                        onBeginRound: (_event, effectContext) =>
                            effectContext.game.actionPhaseActivePlayer === effectContext.ongoingEffect.target[0].owner,
                    },
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
                    }),
                }),
            }),
        });
    }
}
