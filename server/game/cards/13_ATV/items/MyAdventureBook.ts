import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \New Memories\ {E}, 1 {I} — Reveal the top card of your deck. If it's a non-character card or a character card named Kevin, put it into your hand. Otherwise, put it on the bottom of your deck.
// flavor_text: "Thanks for the adventure—now go have a new one! Love, Ellie"

export default class MyAdventureBook extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '106_ATV',
            internalName: 'my adventure book',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[New Memories] <EXERT>, 1 <INK_COST> — Reveal the top card of your deck. If it\'s a non-character card or a character card named Kevin, put it into your hand. Otherwise, put it on the bottom of your deck.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(1)],
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const topCard = context.player.getTopCardOfDeck();
                if (!topCard) {
                    return [AbilityHelper.immediateEffects.noAction()];
                }
                return [
                    AbilityHelper.immediateEffects.reveal({ target: topCard }),
                    (!topCard.isCharacter() || topCard.hasName('Kevin'))
                        ? AbilityHelper.immediateEffects.returnToHand({ target: topCard })
                        : AbilityHelper.immediateEffects.moveToBottomOfDeck({ target: topCard }),
                ];
            }),
        });
    }
}
