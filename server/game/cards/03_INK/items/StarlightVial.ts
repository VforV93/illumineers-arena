import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: EFFICIENT ENERGY — You pay 2 less for the next action you play this turn. TRAP 2 , Banish this item — Draw 2 cards, then choose and discard a card.
// flavor_text: In the wrong hands, this vial of magic could be disastrous.

export default class StarlightVial extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '99_INK',
            internalName: 'starlight vial',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[EFFICIENT ENERGY] <EXERT> — You pay 2 less for the next action you play this turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next action played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Action,
                    limit: AbilityLimit.perRound(1),
                    amount: 2,
                }),
            }),
        });

        registrar.addActionAbility({
            title: '[TRAP] 2 <INK_COST>, Banish this item — Draw 2 cards, then choose and discard a card.',
            cost: [
                AbilityHelper.costs.abilityActivationResourceCost(2),
                AbilityHelper.costs.defeatSelf(),
            ],
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 }),
            ifYouDo: () => ({
                title: 'Choose and discard a card.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 1,
                })),
            }),
        });
    }
}
