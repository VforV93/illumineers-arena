import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { AbilityRestriction, CardType, EventName, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Zero-Point Energy\ {E}, 2 {I} — Chosen character can't challenge during their next turn. \Learn From Their Losses\ Whenever a Robot character is banished, you may banish this item to discard your hand and draw 2 cards.

export default class SyndromeSRemote extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '201_WIL',
            internalName: 'syndrome\'s remote',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[Zero-Point Energy] <EXERT>, 2 <INK_COST> — Chosen character can\'t challenge during their next turn.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(2)],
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

        registrar.addTriggeredAbility({
            title: '[Learn From Their Losses] Whenever a Robot character is banished, you may banish this item to discard your hand and draw 2 cards.',
            optional: true,
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Robot),
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.defeat({ target: context.source }),
                AbilityHelper.immediateEffects.discardEntireHand({ target: context.player }),
                AbilityHelper.immediateEffects.draw({ amount: 2 }),
            ]),
        });
    }
}
