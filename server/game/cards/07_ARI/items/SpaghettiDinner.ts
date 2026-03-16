import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { GainLoreType, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: FINE DINING <EXERT>, 1 <INK_COST> — If you have 2 or more characters in play, gain 1 lore.
// flavor_text: Hey, Tony's! Of course. The very place for a very special occasion. —Tramp

export default class SpaghettiDinner extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '42_ARI',
            internalName: 'spaghetti dinner',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[FINE DINING] <EXERT>, 1 <INK_COST> — If you have 2 or more characters in play, gain 1 lore.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1) as any
            ],
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.player.getPlayCharacters({ zone: ZoneName.Character }).length >= 2,
                onTrue: AbilityHelper.immediateEffects.gainLore({
                    loreAmount: 1,
                    type: GainLoreType.Other
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
