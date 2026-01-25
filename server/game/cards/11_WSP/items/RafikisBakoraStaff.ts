import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType } from '../../../core/Constants';

export default class RafikisBakoraStaff extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '99_WSP',
            internalName: 'rafiki\'s bakora staff',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[READ THE OMENS] <EXERT>, 1 <INK_COST> — Draw a card, then choose and discard a card.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(1)],
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                return [AbilityHelper.immediateEffects.draw({ amount: 2 }),
                    AbilityHelper.immediateEffects.discardCardsFromOwnHand({ amount: 1, target: context.player })];
            })
        });

        registrar.addActionAbility({
            title: '[BONK!] 1 <INK_COST>, Banish this item — Deal 1 damage to chosen character.',
            cost: [AbilityHelper.costs.abilityActivationResourceCost(1), AbilityHelper.costs.defeatSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 })
            }
        });
    }
}
