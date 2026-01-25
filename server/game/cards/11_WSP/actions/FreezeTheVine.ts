import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class FreezeTheVine extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '96_WSP',
            internalName: 'freeze the vine',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish all locations. Draw 2 cards, then choose and discard a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: (context) => ({
                    ['Banish all locations']: AbilityHelper.immediateEffects.simultaneous([
                        AbilityHelper.immediateEffects.defeat((context) => (
                            { target: context.player.getPlayLocations() })),
                        AbilityHelper.immediateEffects.defeat((context) => (
                            { target: context.player.opponent.getPlayLocations() }))
                    ]),
                    ['Draw 2 cards, then choose and discard a card']: AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.draw({ amount: 2 }),
                        AbilityHelper.immediateEffects.discardCardsFromOwnHand({ amount: 1, target: context.player })
                    ]),
                })
            })
        });
    }
}