import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DonaldDuckPerfectGentleman extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '77_ROF',
            internalName: 'donald duck_perfect gentleman'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ALLOW ME] At the start of your turn, each player may draw a card.',
            when: {
                onSetPhase: (event, context) => context.game.actionPhaseActivePlayer === context.source.controller
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.optional({
                    title: 'Draw a card?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 })
                }),
                AbilityHelper.immediateEffects.optional({
                    title: 'Draw a card?',
                    playerChoosingOptional: RelativePlayer.Opponent,
                    innerSystem: AbilityHelper.immediateEffects.draw((context) => ({
                        target: context.player.opponent,
                        amount: 1
                    }))
                })
            ])
        });
    }
}
