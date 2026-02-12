import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class PullTheLever extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '80_JAF',
            internalName: 'pull the lever!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Choose one: • Draw 2 cards. • Each opponent chooses and discards a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Draw 2 cards']: AbilityHelper.immediateEffects.draw({ amount: 2 }),
                    ['Each opponent chooses and discards a card']: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                        target: context.player.opponent,
                        amount: 1
                    }))
                })
            })
        });
    }
}
