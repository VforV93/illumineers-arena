import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: FRESH INK When you play this item, draw a card. UNEXPECTED TREASURE All cards in your hand count as having infinite ink cost.
// flavor_text: It looks like it's been here forever. —Flounder

export default class HiddenInkcaster extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '98_URS',
            internalName: 'hidden inkcaster',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        // FRESH INK: non-optional draw (no "may" in rules text)
        registrar.addWhenPlayedAbility({
            title: '[FRESH INK] When you play this item, draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.draw(),
        });

        // UNEXPECTED TREASURE: All cards in your hand count as having infinite ink cost.
        // This effect is not yet implemented in the engine (increaseCardCostToInk not available).
    }
}
