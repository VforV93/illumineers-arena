import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { RelativePlayer } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TheLibraryAGiftForBelle extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '68_SSK',
            internalName: 'the library_a gift for belle',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[LOST IN A BOOK] Whenever a character is banished while here, you may draw a card.',
            when: {
                onCardBanished: (event, context) => this.isValidDefeat(event, context)
            },
            immediateEffect: AbilityHelper.immediateEffects.optional((context) => ({ title: 'Draw a card', playerChoosingOptional: RelativePlayer.Self, target: context.source.owner, innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 }) }))
        });
    }

    private isValidDefeat(event, context) {
        const eventCard = event.card;
        return (
            eventCard?.isCharacter() &&
            context.source.owner === context.player &&
            event.lastKnownInformation?.parentLocation === context.source
        );
    }
}


