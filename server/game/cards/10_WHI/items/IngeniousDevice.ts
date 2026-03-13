import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class IngeniousDevice extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '201_WHI',
            internalName: 'ingenious device',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SURPRISE PACKAGE] <EXERT>, 2 <INK_COST>, Banish this item — Draw a card, then choose and discard a card.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
                AbilityHelper.costs.defeatSelf()
            ],
            immediateEffect: AbilityHelper.immediateEffects.draw(),
            ifYouDo: {
                title: 'Choose and discard a card.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 1
                }))
            }
        });

        registrar.addTriggeredAbility({
            title: '[TIME GROWS SHORT] During your turn, when this item is banished, deal 3 damage to chosen character or location.',
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source &&
                    context.source.owner === context.game.actionPhaseActivePlayer
            },
            targetResolver: {
                cardTypeFilter: [CardType.Character, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 3 })
            }
        });
    }
}
