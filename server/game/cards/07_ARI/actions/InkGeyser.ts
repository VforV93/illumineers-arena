import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class InkGeyser extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '119_ARI',
            internalName: 'ink geyser',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each player exerts all the cards in their inkwell. Then each player with more than 3 cards in their inkwell returns cards at random from their inkwell to their hand until they have 3 cards in their inkwell.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                return [
                    AbilityHelper.immediateEffects.exert({
                        target: context.player.inkwell
                    }),
                    AbilityHelper.immediateEffects.conditional(
                        (context) => ({
                            condition: () => context.player.inkwell.length > 3,
                            onTrue: AbilityHelper.immediateEffects.randomSelection({
                                target: context.player.getRandomInks(context, context.player.inkwell.length - 3),
                                count: context.player.inkwell.length - 3,
                                innerSystem: AbilityHelper.immediateEffects.returnToHand()
                            })
                        })
                    )

                ];
            }),
            then: (thenContext) => ({  // Implemented with `then` logic to separate the context and make `randomSelection` working properly
                title: 'Each player returns cards at random from their inkwell to their hand until they have 3 cards in their inkwell.',
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                    return [
                        AbilityHelper.immediateEffects.exert({
                            target: context.player.opponent.inkwell
                        }),
                        AbilityHelper.immediateEffects.conditional(
                            (context) => ({
                                condition: () => context.player.opponent.inkwell.length > 3,
                                onTrue: AbilityHelper.immediateEffects.randomSelection({
                                    target: context.player.opponent.getRandomInks(context, context.player.opponent.inkwell.length - 3),
                                    count: context.player.opponent.inkwell.length - 3,
                                    innerSystem: AbilityHelper.immediateEffects.returnToHand()
                                })
                            })
                        )

                    ];
                })
            })
        });
    }
}
