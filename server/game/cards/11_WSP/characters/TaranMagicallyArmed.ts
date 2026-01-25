import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { GameStateChangeRequired } from '../../../core/Constants';

export default class TaranMagicallyArmed extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '44_WSP',
            internalName: 'taran_magically armed'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WEAKEN THE CAULDRON] When you play this character, put up to 2 cards from chosen player\'s discard on the bottom of their deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Your Discard']: AbilityHelper.immediateEffects.lookAtAndSelectCard((context) => ({
                        target: context.player.discard,
                        activePromptTitle: 'Choose up to 2 cards from your discard and put them on the bottom of your deck',
                        maxCards: 2,
                        canChooseFewer: true,
                        immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({ shuffle: true }),
                        mustChangeGameState: GameStateChangeRequired.MustFullyResolve
                    })),

                    ['Opponent\'s Discard']: AbilityHelper.immediateEffects.lookAtAndSelectCard((context) => ({
                        target: context.player.opponent.discard,
                        activePromptTitle: 'Choose up to 2 cards from opponent discard and put them on the bottom of their deck',
                        maxCards: 2,
                        canChooseFewer: true,
                        immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({ shuffle: true }),
                        mustChangeGameState: GameStateChangeRequired.MustFullyResolve
                    }))
                })
            })
        });
    }
}
