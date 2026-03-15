import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, DamageCounterType, EventName, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import { CardTargetResolver } from '../../../core/ability/abilityTargets/CardTargetResolver';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: MAGICAL TOUCH During your turn, whenever a card is put into your inkwell, you may move 1 damage counter from chosen character to chosen opposing character.
// flavor_text: Shanzay's coil flared, sending a tendril of mystical energy toward the damaged glimmer.

export default class AmethystCoil extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '84_ARI',
            internalName: 'amethyst coil',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[MAGICAL TOUCH] During your turn, whenever a card is put into your inkwell, you may move 1 damage counter from chosen character to chosen opposing character.',
            optional: true,
            when: {
                [EventName.OnCardInked]: (event, context) =>
                    event.player === context.source.owner &&
                    context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => {
                    // Check if there are valid opposing character targets (considers Ward and other restrictions)
                    const targetResolver = new CardTargetResolver('damageTarget', {
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
                        zoneFilter: ZoneName.Character
                    });
                    return targetResolver.hasLegalTarget(context);
                },
                onTrue: AbilityHelper.immediateEffects.distributeHealingAmong({
                    cardCondition: (card) => card.isCharacter() && card.damage > 0,
                    amountToDistribute: 1,
                    controller: WildcardRelativePlayer.Any,
                    canChooseNoTargets: true,
                    cardTypeFilter: CardType.Character,
                    maxTargets: 1
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }),
            ifYouDo: (ifYouDoContext) => ({
                title: 'Move the damage counters to chosen opposing character.',
                thenCondition: () => ifYouDoContext.events[0].totalDistributed > 0,
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.damageCounter({
                        type: DamageCounterType.Move,
                        amount: ifYouDoContext.events[0].totalDistributed
                    })
                }
            })
        });
    }
}
