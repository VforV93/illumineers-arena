import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MowgliManCub extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '19_WHI',
            internalName: 'mowgli_man cub'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HAVE A BETTER LOOK] When you play this character, chosen opponent reveals their hand and discards a non-character card of their choice.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                return [
                    AbilityHelper.immediateEffects.reveal({
                        target: context.player.opponent.hand,
                        useDisplayPrompt: true,
                        promptedPlayer: RelativePlayer.Self,
                        activePromptTitle: 'Opponent\'s hand'
                    }),
                    AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                        target: context.player.opponent,
                        cardCondition: (card) => !card.isCharacter(),
                        amount: 1
                    }))
                ];
            })
        });
    }
}
