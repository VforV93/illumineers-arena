import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: FAVORABLE CHANCE During your turn, whenever a card is put into your inkwell, you may reveal the top card of your deck. If it's an item card, you may play that item for free and it enters play exerted. Otherwise, put it on the bottom of your deck.

export default class OswaldTheLuckyRabbit extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '142_AZS',
            internalName: 'oswald_the lucky rabbit',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[FAVORABLE CHANCE] During your turn, whenever a card is put into your inkwell, you may reveal the top card of your deck. If it\'s an item card, you may play that item for free and it enters play exerted. Otherwise, put it on the bottom of your deck.',
            optional: true,
            when: {
                onCardInked: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const topCard = context.player.getTopCardOfDeck();
                return [
                    AbilityHelper.immediateEffects.reveal({
                        target: topCard,
                        useDisplayPrompt: false,
                        promptedPlayer: RelativePlayer.Self,
                        activePromptTitle: 'Reveal the top card of your deck'
                    }),
                    AbilityHelper.immediateEffects.conditional({
                        condition: () => topCard.isItem(),
                        onTrue: AbilityHelper.immediateEffects.optional({
                            title: 'Play the revealed item for free (it enters play exerted)?',
                            playerChoosingOptional: RelativePlayer.Self,
                            innerSystem: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                                playAsType: CardType.Item,
                                target: topCard,
                                entersExerted: true,
                                adjustCost: { costAdjustType: CostAdjustType.Free }
                            })
                        }),
                        onFalse: AbilityHelper.immediateEffects.moveToBottomOfDeck({
                            target: topCard
                        })
                    })
                ];
            })
        });
    }
}
