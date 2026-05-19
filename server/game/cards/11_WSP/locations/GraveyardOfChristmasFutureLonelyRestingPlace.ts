import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class GraveyardOfChristmasFutureLonelyRestingPlace extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '135_WSP',
            internalName: 'graveyard of christmas future_lonely resting place',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[NEW ARRIVAL] Whenever you move a character here, put the top card of your deck under this location facedown.',
            when: {
                onCharacterMovesToLocation: (event, context) => event.card === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.putCardUnder((context) => ({ target: context.source }))
        });

        registrar.addTriggeredAbility({
            title: '[ANOTHER CHANCE] At the start of your turn, you may put all cards from under this location into your hand. If you do, banish this location.',
            when: {
                onSetPhase: (event, context) => context.game.actionPhaseActivePlayer === context.source.owner && context.source.numberOfCardsUnder() > 0
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.moveSpecificCard((context) => ({ target: context.source.underZone?.getCards() ?? [] })),
            ifYouDo: (ifYouDoContext) => ({
                title: 'Banish this location.',
                thenCondition: () => ifYouDoContext.events[0].totalMoved > 0,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            })
        });
    }
}


