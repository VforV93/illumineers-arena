import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DaisyDuckDonaldsDate extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '16_SSK',
            internalName: 'daisy duck_donald\'s date'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[BIG PRIZE] Whenever this character quests, each opponent reveals the top card of their deck. If it\'s a character card, they may put it into their hand. Otherwise, they put it on the bottom of their deck.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const topCard = context.player.opponent.getTopCardOfDeck();
                return [
                    AbilityHelper.immediateEffects.reveal({
                        target: topCard,
                        useDisplayPrompt: false,
                        promptedPlayer: RelativePlayer.Self,
                        activePromptTitle: 'Reveal the top card of your opponent\'s deck'
                    }),
                    AbilityHelper.immediateEffects.reveal({
                        target: topCard,
                        useDisplayPrompt: false,
                        promptedPlayer: RelativePlayer.Opponent,
                        activePromptTitle: 'Reveal the top card of your deck',
                    }),
                    AbilityHelper.immediateEffects.conditional({
                        condition: () => topCard.isCharacter(),
                        onTrue: AbilityHelper.immediateEffects.optional({
                            title: 'Put the revealed card into your hand?',
                            playerChoosingOptional: RelativePlayer.Opponent,
                            innerSystem: AbilityHelper.immediateEffects.moveSpecificCard({
                                target: topCard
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
