import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GameStateChangeRequired } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SWEEP When you play this character, you may shuffle a card from any discard into its player's deck.
// flavor_text: In the immense story-forge known as the Great Illuminary, there is always work to be done.

export default class MagicBroomBucketBrigade extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '47_TFC',
            internalName: 'magic broom_bucket brigade',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SWEEP] When you play this character, you may shuffle a card from any discard into its player\'s deck.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Your Discard']: AbilityHelper.immediateEffects.lookAtAndSelectCard((ctx) => ({
                        target: ctx.player.discard,
                        activePromptTitle: 'Choose a card from your discard to shuffle into your deck',
                        maxCards: 1,
                        canChooseFewer: true,
                        immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({ shuffle: true }),
                        mustChangeGameState: GameStateChangeRequired.MustFullyResolve,
                    })),
                    ['Opponent\'s Discard']: AbilityHelper.immediateEffects.lookAtAndSelectCard((ctx) => ({
                        target: ctx.player.opponent.discard,
                        activePromptTitle: 'Choose a card from opponent\'s discard to shuffle into their deck',
                        maxCards: 1,
                        canChooseFewer: true,
                        immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({ shuffle: true }),
                        mustChangeGameState: GameStateChangeRequired.MustFullyResolve,
                    })),
                    ['Skip']: AbilityHelper.immediateEffects.noAction(),
                }),
            }),
        });
    }
}
