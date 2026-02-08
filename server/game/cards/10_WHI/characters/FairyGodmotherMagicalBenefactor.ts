import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class FairyGodmotherMagicalBenefactor extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '192_WHI',
            internalName: 'fairy godmother_magical benefactor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[STUNNING TRANSFORMATION] Whenever you put a card under this character, you may banish chosen opposing character. If you do, their player may reveal the top card of their deck. If that card is a character or item card, they may play it for free. Otherwise, they put it on the bottom of their deck.',
            when: {
                onPutCardUnder: (event, context) => event.card === context.source
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            },
            ifYouDo: (ifYouDoContext) => {
                const opponent = ifYouDoContext.player.opponent;
                const opponentTopCard = opponent.getTopCardOfDeck();
                return {
                    title: 'Their player may reveal the top card of their deck. If that card is a character or item card, they may play it for free. Otherwise, they put it on the bottom of their deck.',
                    thenCondition: () => opponentTopCard != null,
                    immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                        const topCard = context.player.opponent.getTopCardOfDeck();
                        const isCharacterOrItem = topCard?.isCharacter() ?? topCard?.isItem() ?? false;
                        return [
                            AbilityHelper.immediateEffects.conditional({
                                condition: () => isCharacterOrItem,
                                onTrue: AbilityHelper.immediateEffects.sequential([
                                    AbilityHelper.immediateEffects.reveal({
                                        target: topCard,
                                        activePromptTitle: 'Your top card',
                                        useDisplayPrompt: true,
                                        promptedPlayer: RelativePlayer.Opponent
                                    }),
                                    AbilityHelper.immediateEffects.optional({
                                        title: 'Play the revealed character or item for free?',
                                        playerChoosingOptional: RelativePlayer.Opponent,
                                        innerSystem: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                                            playAsType: (topCard?.isCharacter() ? CardType.Character : CardType.Item),
                                            target: topCard,
                                            adjustCost: { costAdjustType: CostAdjustType.Free },
                                            playerOverride: RelativePlayer.Opponent
                                        })
                                    })
                                ]),
                                onFalse: AbilityHelper.immediateEffects.sequential([
                                    AbilityHelper.immediateEffects.reveal({
                                        target: topCard
                                    }),
                                    AbilityHelper.immediateEffects.moveToBottomOfDeck({ target: topCard })
                                ])
                            })
                        ];
                    })
                };
            }
        });
    }
}
