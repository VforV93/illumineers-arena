import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GameStateChangeRequired } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MagicaDeSpellShadowyAndSinister extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '41_WHI',
            internalName: 'magica de spell_shadowy and sinister',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DARK INCANTATION] When you play this character, you may shuffle a card from chosen player\'s discard into their deck.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Your Discard']: AbilityHelper.immediateEffects.lookAtAndSelectCard((context) => ({
                        target: context.player.discard,
                        activePromptTitle: 'Choose a card from your discard to shuffle into your deck',
                        maxCards: 1,
                        canChooseFewer: true,
                        immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({ shuffle: true }),
                        mustChangeGameState: GameStateChangeRequired.MustFullyResolve
                    })),

                    ['Opponent\'s Discard']: AbilityHelper.immediateEffects.lookAtAndSelectCard((context) => ({
                        target: context.player.opponent.discard,
                        activePromptTitle: 'Choose a card from opponent\'s discard to shuffle into their deck',
                        maxCards: 1,
                        canChooseFewer: true,
                        immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({ shuffle: true }),
                        mustChangeGameState: GameStateChangeRequired.MustFullyResolve
                    })),

                    ['Skip']: AbilityHelper.immediateEffects.noAction(),
                })
            })
        });
    }
}
