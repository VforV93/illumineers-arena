import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { Subtype } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: ENERGY CONVERTER Whenever you play a Floodborn character, if you used Shift to play them, you may draw a card.
// flavor_text: Battery at 100%. Ready for action! —Hiro

export default class BaymaxSChargingStation extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '180_ARI',
            internalName: 'baymax\'s charging station',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[ENERGY CONVERTER] Whenever you play a Floodborn character, if you used Shift to play them, you may draw a card.',
            optional: true,
            when: {
                onShiftDeclared: (event, context) =>
                    event.context.player === context.source.owner &&
                    event.shiftingCharacter.hasSomeSubtype(Subtype.Floodborn)
            },
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}
