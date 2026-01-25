import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType, RelativePlayer } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

export default class LetsGetDangerous extends SongCard {
    protected override getImplementationId() {
        return {
            id: '198_WSP',
            internalName: 'let\'s get dangerous'
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Each player shuffles their deck and then reveals the top card. Each player who reveals a character card may play that character for free. Otherwise, put the revealed cards on the bottom of their player\'s deck.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.shuffleDeck({
                    target: context.player
                }),
                AbilityHelper.immediateEffects.shuffleDeck()
            ]),
            then: (thenContext) => ({
                title: 'Each player who reveals a character card may play that character for free. Otherwise, put the revealed cards on the bottom of their player\'s deck.',
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                    const yourTopCard = context.player.getTopCardOfDeck();
                    const opponentTopCard = context.player.opponent.getTopCardOfDeck();
                    return [
                        AbilityHelper.immediateEffects.conditional((context) => ({
                            condition: () => yourTopCard.isCharacter(),
                            onTrue: AbilityHelper.immediateEffects.lookAtAndChooseOption((context) => ({
                                target: yourTopCard,
                                perCardButtons: [
                                    {
                                        text: 'Play for free',
                                        arg: 'play-free',
                                        immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                                            playAsType: CardType.Character,
                                            target: yourTopCard,
                                            adjustCost: { costAdjustType: CostAdjustType.Free }
                                        })
                                    },
                                    {
                                        text: 'Put on bottom of deck',
                                        arg: 'bottom',
                                        immediateEffect: AbilityHelper.immediateEffects.sequential([
                                            AbilityHelper.immediateEffects.reveal({
                                                target: yourTopCard,
                                                activePromptTitle: 'Opponet\'s top card to put on the bottom of their deck',
                                                useDisplayPrompt: true,
                                                promptedPlayer: RelativePlayer.Opponent
                                            }),
                                            AbilityHelper.immediateEffects.moveToBottomOfDeck({ target: yourTopCard })
                                        ])
                                    }
                                ]
                            })),
                            onFalse: AbilityHelper.immediateEffects.sequential([
                                AbilityHelper.immediateEffects.reveal({
                                    target: yourTopCard,
                                    activePromptTitle: 'Your top card to put on the bottom of your deck',
                                    useDisplayPrompt: true
                                }),
                                AbilityHelper.immediateEffects.reveal({
                                    target: yourTopCard,
                                    activePromptTitle: 'Opponet\'s top card to put on the bottom of their deck',
                                    useDisplayPrompt: true,
                                    promptedPlayer: RelativePlayer.Opponent
                                }),
                                AbilityHelper.immediateEffects.moveToBottomOfDeck({ target: yourTopCard })
                            ])
                        })),
                        AbilityHelper.immediateEffects.conditional((context) => ({
                            condition: () => opponentTopCard.isCharacter(),
                            onTrue: AbilityHelper.immediateEffects.sequential([
                                AbilityHelper.immediateEffects.reveal({
                                    target: opponentTopCard,
                                    activePromptTitle: 'Your top card',
                                    useDisplayPrompt: true,
                                    promptedPlayer: RelativePlayer.Opponent
                                }),
                                AbilityHelper.immediateEffects.optional({
                                    title: 'Play the revealed character for free?',
                                    playerChoosingOptional: RelativePlayer.Opponent,
                                    innerSystem: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                                        playAsType: CardType.Character,
                                        target: opponentTopCard,
                                        adjustCost: { costAdjustType: CostAdjustType.Free },
                                        canPlayFromAnyZone: true,
                                        playerOverride: RelativePlayer.Opponent
                                    })
                                })]),
                            onFalse: AbilityHelper.immediateEffects.sequential([
                                AbilityHelper.immediateEffects.reveal({
                                    target: opponentTopCard,
                                    activePromptTitle: 'Your top card to put on the bottom of your deck',
                                    useDisplayPrompt: true,
                                    promptedPlayer: RelativePlayer.Opponent
                                }),
                                AbilityHelper.immediateEffects.reveal({
                                    target: opponentTopCard,
                                    activePromptTitle: 'Opponet\'s top card to put on the bottom of their deck',
                                    useDisplayPrompt: true,
                                    promptedPlayer: RelativePlayer.Self
                                }),
                                AbilityHelper.immediateEffects.moveToBottomOfDeck({ target: opponentTopCard })
                            ])
                        })),
                    ];
                })
            })

        });
    }
}
