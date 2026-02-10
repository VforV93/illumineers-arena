import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JafarHighSultanOfLorcana extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '74_JAF',
            internalName: 'jafar_high sultan of lorcana'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[DARK POWER] Whenever this character quests, you may draw a card, then choose and discard a card. If an Illusion character card is discarded this way, you may play that character for free.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw(),
            ifYouDo: () => ({
                title: 'Choose and discard a card. If an Illusion character is discarded this way, you may play that character for free.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 1,
                    ifYouDoWithDiscardedCards: (_ctx, discardedCards) => {
                        const card = discardedCards[0];
                        return AbilityHelper.immediateEffects.conditional({
                            condition: () => card.isCharacter() && card.hasSomeSubtype(Subtype.Illusion),
                            onTrue: AbilityHelper.immediateEffects.optional({
                                title: 'Play that Illusion character for free?',
                                playerChoosingOptional: RelativePlayer.Self,
                                innerSystem: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                                    target: card,
                                    playAsType: CardType.Character,
                                    adjustCost: { costAdjustType: CostAdjustType.Free }
                                })
                            }),
                            onFalse: AbilityHelper.immediateEffects.noAction()
                        });
                    }
                }))
            })
        });
    }
}
