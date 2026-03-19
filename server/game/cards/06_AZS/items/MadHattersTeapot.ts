import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MadHattersTeapot extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '66_AZS',
            internalName: 'mad hatter\'s teapot',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[NO ROOM, NO ROOM] <EXERT>, 1 <INK_COST> — Each opponent puts the top card of their deck into their discard.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
            ],
            immediateEffect: AbilityHelper.immediateEffects.discardFromDeck((context) => ({
                amount: 1,
                target: context.player.opponent,
            })),
        });
    }
}
