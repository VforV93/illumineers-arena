import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, RelativePlayer } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: LABORATORY If you have a character here, you pay 1 less to play items.
// flavor_text: Some of the most important tools in Lorcana are crafted here.

export default class BelleSHouseMauriceSWorkshop extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '168_INK',
            internalName: 'belle\'s house_maurice\'s workshop',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[LABORATORY] If you have a character here, you pay 1 less to play items.',
            condition: (context) => context.source.charactersIn.length > 0,
            targetController: RelativePlayer.Self,
            ongoingEffect: AbilityHelper.ongoingEffects.decreaseCost({
                cardTypeFilter: CardType.Item,
                amount: 1,
            }),
        });
    }
}
