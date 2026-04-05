import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: SPEAK! <EXERT>, 4 <INK_COST> — Draw a card.
export default class MagicMirror extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '66_TFC',
            internalName: 'magic mirror',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SPEAK!] <EXERT>, 4 <INK_COST> — Draw a card.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(4),
            ],
            immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({
                target: context.player,
                amount: 1,
            })),
        });
    }
}
