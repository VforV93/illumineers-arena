import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: GOOD OR EVIL Banish this item — If you have a character named Jafar in play, draw 2 cards. If you have a character named Genie in play, return chosen character with cost 4 or less to their player's hand.

export default class TheLamp extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '64_INK',
            internalName: 'the lamp',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[GOOD OR EVIL] Banish this item — If you have a character named Jafar in play, draw 2 cards. If you have a character named Genie in play, return chosen character with cost 4 or less to their player\'s hand.',
            cost: AbilityHelper.costs.defeatSelf(),
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.conditional((ctx) => ({
                    condition: () => ctx.player.getPlayCharacters({ condition: (card) => card.hasName('Jafar') }).length > 0,
                    onTrue: AbilityHelper.immediateEffects.draw({ amount: 2 }),
                    onFalse: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                })),
                AbilityHelper.immediateEffects.conditional((ctx) => ({
                    condition: () => ctx.player.getPlayCharacters({ condition: (card) => card.hasName('Genie') }).length > 0,
                    onTrue: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Character,
                        controller: WildcardRelativePlayer.Any,
                        zoneFilter: ZoneName.Character,
                        cardCondition: (card) => card.hasCost() && card.cost <= 4,
                        immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                    }),
                    onFalse: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                })),
            ]),
        });
    }
}
