import { ItemCard } from '../../../core/card/ItemCard';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Full of Potential\ This item enters play exerted.
// flavor_text: It doesn't have much flavor.

export default class Potato extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '105_ATV',
            internalName: 'potato',
        };
    }

    public override setupCardAbilities(_registrar: IInPlayCardAbilityRegistrar<this>) {
        this.configureEntersExerted('[Full of Potential]');
    }
}
