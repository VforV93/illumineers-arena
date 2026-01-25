import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TheFrozenVineMonstrousPlant extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '68_WSP',
            internalName: 'the frozen vine_monstrous plant',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[PERSISTENT PROBLEM] When this location is banished, if there was an exerted character here, return this card from your discard to your hand.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: (context) => context.event.lastKnownInformation.charactersIn.some((card) => card.isCharacter() && card.exerted),
                onTrue: AbilityHelper.immediateEffects.returnToHand(),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}


