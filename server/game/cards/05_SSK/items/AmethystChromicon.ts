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
