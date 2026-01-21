import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class SimbaKingInTheMaking extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '20_WHI',
            internalName: 'simba_king in the making'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TIMELY ALLIANCE] Whenever you put a card under this character, you may reveal the top card of your deck. If it\'s a character card, you may play that character for free and they enter play exerted. Otherwise, put it on the bottom of your deck.',
            when: {
                onPutCardUnder: (event, context) => event.card === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getTopCardOfDeck()?.isCharacter(),
                onTrue: AbilityHelper.immediateEffects.sequential(
                    (context) => {
                        const topCard = context.player.getTopCardOfDeck();
                        return [
                            AbilityHelper.immediateEffects.optional({ title: 'Play the top card of your deck for free and they enter play exerted?',
                                playerChoosingOptional: RelativePlayer.Self,
                                innerSystem: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                                    playAsType: CardType.Character,
                                    target: topCard,
                                    entersExerted: true,
                                    adjustCost: { costAdjustType: CostAdjustType.Free }
                                }) }),
                            AbilityHelper.immediateEffects.conditional({ condition: () => topCard.zoneName === ZoneName.Character,
                                onTrue: AbilityHelper.immediateEffects.noAction(),
                                onFalse: AbilityHelper.immediateEffects.reveal({
                                    target: topCard,
                                    useDisplayPrompt: true,
                                    promptedPlayer: RelativePlayer.Opponent,
                                    activePromptTitle: 'Opponet\'s top card to put on the bottom of their deck',
                                }) })
                        ];
                    }),
                onFalse: AbilityHelper.immediateEffects.sequential((context) => {
                    const topCard = context.player.getTopCardOfDeck();
                    return [
                        AbilityHelper.immediateEffects.reveal({
                            target: topCard,
                            useDisplayPrompt: true,
                            promptedPlayer: RelativePlayer.Self,
                            activePromptTitle: 'Top card to put on the bottom of your deck'
                        }),
                        AbilityHelper.immediateEffects.reveal({
                            target: topCard,
                            useDisplayPrompt: true,
                            promptedPlayer: RelativePlayer.Opponent,
                            activePromptTitle: 'Opponet\'s top card to put on the bottom of their deck',
                        }),
                        AbilityHelper.immediateEffects.moveToBottomOfDeck({
                            target: context.player.getTopCardOfDeck()
                        })
                    ];
                })
            }))
        });
    }
}
