import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { GainLoreType } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: BRING IT HOME, KID! When you move a character here from a location, you may banish this location to gain 3 lore and draw 3 cards.

export default class SugarRushSpeedwayFinishLine extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '35_AZS',
            internalName: 'sugar rush speedway_finish line',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[BRING IT HOME, KID!] When you move a character here from a location, you may banish this location to gain 3 lore and draw 3 cards.',
            when: {
                onCharacterMovesToLocation: (event, context) =>
                    event.toLocation === context.source &&
                    event.player === context.source.owner &&
                    event.lastKnownInformation.movingCharacterLocation &&
                    event.lastKnownInformation.movingCharacterLocation !== context.source
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.defeat(),
            ifYouDo: () => ({
                title: 'Gain 3 lore and draw 3 cards.',
                immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.draw({ amount: 3 }),
                    AbilityHelper.immediateEffects.gainLore({
                        loreAmount: 3,
                        type: GainLoreType.Other
                    })
                ])
            })
        });
    }
}
