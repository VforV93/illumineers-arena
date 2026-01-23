import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TimonSnowballSwiper extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '16_WSP',
            internalName: 'timon_snowball swiper'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[GET RID OF THAT] When you play this character, chosen opponent reveals their hand and discards a non-character card of your choice.',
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
