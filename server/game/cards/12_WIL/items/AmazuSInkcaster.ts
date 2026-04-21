import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { TargetMode } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \On the Horizon\ {E}, 1 {I} — Look at the top 4 cards of your deck. You may reveal a location card and put it into your hand. Put the rest on the bottom of your deck in any order.
// flavor_text: "It always points the way to new adventures." —Amazu, an Illumineer

export default class AmazuSInkcaster extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '134_WIL',
            internalName: 'amazu\'s inkcaster',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[On the Horizon] <EXERT>, 1 <INK_COST> — Look at the top 4 cards of your deck. You may reveal a location card and put it into your hand. Put the rest on the bottom of your deck in any order.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(1)],
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                searchCount: 4,
                selectCount: 1,
                cardCondition: (card) => card.isLocation(),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                orderRemainingCards: true,
            }),
        });
    }
}
