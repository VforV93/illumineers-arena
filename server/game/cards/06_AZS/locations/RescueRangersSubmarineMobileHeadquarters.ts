import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class RescueRangersSubmarineMobileHeadquarters extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '169_AZS',
            internalName: 'rescue rangers submarine_mobile headquarters',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[PLANNING SESSION] At the start of your turn, if you have a character here, you may put the top card of your deck into your inkwell facedown and exerted.',
            optional: true,
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.source.charactersIn.length > 0,
                onTrue: AbilityHelper.immediateEffects.inkCard({ target: context.player.getTopCardOfDeck() }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
