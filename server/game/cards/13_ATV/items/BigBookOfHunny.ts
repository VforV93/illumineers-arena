import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { Subtype } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Invoke Hunny\ {E}, 2 {I} — Reveal the top card of your deck. If it's a Hunny card, put it into your hand. Otherwise, put it on the bottom of your deck.

export default class BigBookOfHunny extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '174_ATV',
            internalName: 'big book of hunny',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[Invoke Hunny] <EXERT>, 2 <INK_COST> — Reveal the top card of your deck. If it\'s a Hunny card, put it into your hand. Otherwise, put it on the bottom of your deck.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(2)],
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const topCard = context.player.getTopCardOfDeck();
                if (!topCard) return [AbilityHelper.immediateEffects.noAction()];
                return [
                    AbilityHelper.immediateEffects.reveal({ target: topCard }),
                    topCard.hasSomeSubtype(Subtype.Hunny)
                        ? AbilityHelper.immediateEffects.returnToHand({ target: topCard })
                        : AbilityHelper.immediateEffects.moveToBottomOfDeck({ target: topCard }),
                ];
            }),
        });
    }
}
