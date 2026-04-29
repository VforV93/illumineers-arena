import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: USING THE MIRROR At the start of your turn, for each character you have here, you may draw a card.
// flavor_text: Those who visit the mirror can choose their question—but not the answer.

export default class TheQueenSCastleMirrorChamber extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '67_INK',
            internalName: 'the queen\'s castle_mirror chamber',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[USING THE MIRROR] At the start of your turn, for each character you have here, you may draw a card.',
            optional: true,
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.source.charactersIn.length > 0,
                onTrue: AbilityHelper.immediateEffects.draw({ amount: context.source.charactersIn.length }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
