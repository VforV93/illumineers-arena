import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ChiefBogoCommandingOfficer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '18_JAF',
            internalName: 'chief bogo_commanding officer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SENDING BACKUP] During an opponent\'s turn, whenever one of your characters with Bodyguard is banished, you may reveal the top card of your deck. If it\'s a character card with cost 5 or less, you may play that character for free. Otherwise, put it on the top of your deck.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner.opponent &&
                    event.card.isCharacter() &&
                    event.card.hasSomeKeyword(KeywordName.Bodyguard) &&
                    event.card.owner === context.source.owner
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
                    AbilityHelper.immediateEffects.conditional((context) => ({
                        condition: () => topCard.isCharacter() && topCard.cost <= 5,
                        onTrue: AbilityHelper.immediateEffects.optional({
                            title: 'Play the revealed character for free?',
                            playerChoosingOptional: RelativePlayer.Self,
                            innerSystem: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                                playAsType: CardType.Character,
                                target: topCard,
                                adjustCost: { costAdjustType: CostAdjustType.Free },
                                // canPlayFromAnyZone: true
                            })
                        }),
                        onFalse: AbilityHelper.immediateEffects.noAction()
                    }))
                ];
            })
        });
    }
}
