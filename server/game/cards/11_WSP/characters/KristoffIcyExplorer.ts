import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GameStateChangeRequired, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KristoffIcyExplorer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '51_WSP',
            internalName: 'kristoff_icy explorer'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HIDDEN DEPTHS] When you play this character, if you have a character named Anna in play, you may put a card from chosen player\'s discard on the bottom of their deck.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.hasCardInPlayWithTitle('Anna', CardType.Character),
                onTrue: AbilityHelper.immediateEffects.chooseModalEffects({
                    amountOfChoices: 1,
                    choices: () => ({
                        ['Your Discard']: AbilityHelper.immediateEffects.lookAtAndSelectCard((effectContext) => ({
                            target: effectContext.player.discard,
                            activePromptTitle: 'Choose a card from your discard to put on the bottom of your deck',
                            maxCards: 1,
                            canChooseFewer: true,
                            immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
                            mustChangeGameState: GameStateChangeRequired.MustFullyResolve
                        })),
                        ['Opponent\'s Discard']: AbilityHelper.immediateEffects.lookAtAndSelectCard((effectContext) => ({
                            target: effectContext.player.opponent.discard,
                            activePromptTitle: 'Choose a card from opponent discard to put on the bottom of their deck',
                            maxCards: 1,
                            canChooseFewer: true,
                            immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
                            mustChangeGameState: GameStateChangeRequired.MustFullyResolve
                        }))
                    })
                }),
            }))
        });

        registrar.addTriggeredAbility({
            title: '[STROKE OF LUCK] Once during your turn, whenever a card leaves your discard, draw a card.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCardMoved: (event, context) =>
                    event.originalZone === ZoneName.Discard &&
                    event.card.owner === context.source.controller &&
                    context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 })
        });
    }
}
