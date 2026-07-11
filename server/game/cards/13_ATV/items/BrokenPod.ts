import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { GameStateChangeRequired } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Renewal Process\ {E}, 1 {I} — Put a card from chosen player's discard on the bottom of their deck.
// flavor_text: "Looks like another vineling's on the loose. Let's go get it." —Venturo, an Illumineer

export default class BrokenPod extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '70_ATV',
            internalName: 'broken pod',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[Renewal Process] <EXERT>, 1 <INK_COST> — Put a card from chosen player\'s discard on the bottom of their deck.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
            ],
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Your Discard']: AbilityHelper.immediateEffects.lookAtAndSelectCard((context) => ({
                        target: context.player.discard,
                        activePromptTitle: 'Choose a card from your discard to put on the bottom of your deck',
                        maxCards: 1,
                        canChooseFewer: true,
                        immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
                        mustChangeGameState: GameStateChangeRequired.MustFullyResolve,
                    })),
                    ['Opponent\'s Discard']: AbilityHelper.immediateEffects.lookAtAndSelectCard((context) => ({
                        target: context.player.opponent.discard,
                        activePromptTitle: 'Choose a card from opponent\'s discard to put on the bottom of their deck',
                        maxCards: 1,
                        canChooseFewer: true,
                        immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
                        mustChangeGameState: GameStateChangeRequired.MustFullyResolve,
                    })),
                }),
            }),
        });
    }
}
