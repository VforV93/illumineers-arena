import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: CREATE LIFE <EXERT>, 2 <INK_COST> — Put the top card of your deck into your inkwell facedown and exerted.
export default class HeartOfTeFiti extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '164_INK',
            internalName: 'heart of te fiti',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[CREATE LIFE] <EXERT>, 2 <INK_COST> — Put the top card of your deck into your inkwell facedown and exerted.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({
                target: context.player.getTopCardOfDeck(),
            })),
        });
    }
}
