import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: NIGHT OUT Characters can't be challenged while here.
// flavor_text: In New Orleans, dreams can come true.

export default class TianaSPalaceJazzRestaurant extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '34_INK',
            internalName: 'tiana\'s palace_jazz restaurant',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[NIGHT OUT] Characters can\'t be challenged while here.',
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.BeAttacked }),
        });
    }
}
