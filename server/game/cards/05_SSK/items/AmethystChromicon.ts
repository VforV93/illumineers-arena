import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { RelativePlayer } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class AmethystChromicon extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '66_SSK',
            internalName: 'amethyst chromicon',
        };
    }

    // public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
    //     registrar.addActionAbility({
    //         title: '[AMETHYST LIGHT] — Each player may draw a card.',
    //         cost: AbilityHelper.costs.exhaustSelf(),
    //         optional: true,
    //         playerChoosingOptional: RelativePlayer.Opponent,
    //         immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({ amount: 1, target: context.player.opponent }))

    //     });
    // }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[AMETHYST LIGHT] <EXERT> — Each player may draw a card.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['You Draw']: AbilityHelper.immediateEffects.optional((context) => ({ title: 'Draw a card', playerChoosingOptional: RelativePlayer.Self, target: context.player, innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 }) })),
                    ['Opponent Draw']: AbilityHelper.immediateEffects.optional((context) => ({ title: 'Draw a card', playerChoosingOptional: RelativePlayer.Opponent, target: context.player.opponent, innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 }) }))
                })
            })
        });
    }
}


// immediateEffect: AbilityHelper.immediateEffects.optional((context) => ({ title: 'Draw a card', target: context.player.opponent, innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 }) }))


// This ask the active player if trigger, if trigger the opponent draws
// AbilityHelper.immediateEffects.optional((context) => ({ title: 'Draw a card', target: context.player.opponent, innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 }) }))

// AbilityHelper.immediateEffects.sequential([
//     AbilityHelper.immediateEffects.optional({ title: 'Draw a card', innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 }) }),  // , optional: true
//     AbilityHelper.immediateEffects.optional({ title: 'Draw a card', innerSystem: AbilityHelper.immediateEffects.draw((context) => ({ amount: 1, target: context.player.opponent })) })  // , optional: true
// ])


// AbilityHelper.immediateEffects.simultaneous([
//     AbilityHelper.immediateEffects.draw({ amount: 1, optional: true }),
//     AbilityHelper.immediateEffects.draw((context) => ({ amount: 1, target: context.player.opponent, optional: true }))
// ])

// AbilityHelper.immediateEffects.draw({ amount: 1, optional: true }),