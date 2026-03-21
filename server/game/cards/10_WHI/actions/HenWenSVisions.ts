import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { TargetMode } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class HenWenSVisions extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '161_WHI',
            internalName: 'hen wen\'s visions',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Look at the top 4 cards of your deck. Put 1 on the top of your deck and the rest on the bottom in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: false,
                revealSelected: false,
                selectCount: 1,
                searchCount: 4,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({}),
                message: '{0} moves a card on top of their deck',
                messageArgs: (context) => [context.player],
                orderRemainingCards: true,
            })
        });
    }
}
