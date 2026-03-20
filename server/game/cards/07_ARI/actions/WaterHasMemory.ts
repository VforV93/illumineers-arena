import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { TargetMode } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class WaterHasMemory extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '177_ARI',
            internalName: 'water has memory',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Look at the top 4 cards of chosen player\'s deck. Put one on the top of their deck and the rest on the bottom of their deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Your deck']: AbilityHelper.immediateEffects.deckSearch({
                        targetMode: TargetMode.UpTo,
                        canChooseFewer: false,
                        revealSelected: false,
                        selectCount: 1,
                        searchCount: 4,
                        selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                        remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({}),
                        message: '{0} puts a card on top of their deck',
                        messageArgs: (context) => [context.player],
                        orderRemainingCards: true,
                    }),
                    ['Opponent\'s deck']: AbilityHelper.immediateEffects.deckSearch((context) => ({
                        player: context.player.opponent,
                        targetMode: TargetMode.UpTo,
                        canChooseFewer: false,
                        revealSelected: false,
                        selectCount: 1,
                        searchCount: 4,
                        selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                        remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({}),
                        message: '{0} puts a card on top of {1}\'s deck',
                        messageArgs: (ctx) => [ctx.player, ctx.player.opponent],
                        orderRemainingCards: true,
                    }))
                })
            })
        });
    }
}
