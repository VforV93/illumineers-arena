import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Choose one: • Return chosen character to their player's hand. • Put a card named Pull the Lever! from your discard on the bottom of your deck to put chosen character on the bottom of their player's deck.

export default class WrongLever extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '116_JAF',
            internalName: 'wrong lever!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Choose one: • Return chosen character to their player\'s hand. • Put a card named Pull the Lever! from your discard on the bottom of your deck to put chosen character on the bottom of their player\'s deck.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects((context) => {
                const pullTheLeverCost = AbilityHelper.costs.moveCardToBottomOfDeckFromOwnDiscard({
                    cardCondition: (card) => card.title?.toLowerCase() === 'pull the lever!',
                });
                return {
                    amountOfChoices: 1,
                    choices: () => ({
                        ['Return chosen character to their player\'s hand']: AbilityHelper.immediateEffects.selectCard({
                            cardTypeFilter: CardType.Character,
                            zoneFilter: ZoneName.Character,
                            immediateEffect: AbilityHelper.immediateEffects.returnToHand()
                        }),
                        ...(pullTheLeverCost.canPay(context) && {
                            ['Put Pull the Lever! from discard on bottom of your deck to put chosen character on bottom of their deck']: AbilityHelper.immediateEffects.sequential(() => [
                                AbilityHelper.immediateEffects.selectCard({
                                    zoneFilter: ZoneName.Discard,
                                    controller: RelativePlayer.Self,
                                    cardCondition: (card) => card.title?.toLowerCase() === 'pull the lever!',
                                    activePromptTitle: 'Choose Pull the Lever! from your discard to put on bottom of your deck',
                                    immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck()
                                }),
                                AbilityHelper.immediateEffects.selectCard({
                                    cardTypeFilter: CardType.Character,
                                    zoneFilter: ZoneName.Character,
                                    activePromptTitle: 'Choose a character to put on bottom of their deck',
                                    immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck()
                                })
                            ])
                        })
                    })
                };
            })
        });
    }
}
