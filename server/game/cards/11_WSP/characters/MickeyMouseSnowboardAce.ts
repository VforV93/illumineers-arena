import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MickeyMouseSnowboardAce extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '91_WSP',
            internalName: 'mickey mouse_snowboard ace'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[SLIPPERY SLOPE]',
            text: 'When you play this character and when he leaves play, each opponent chooses and discards a card.'
        });

        registrar.addWhenPlayedAbility({
            title: '[SLIPPERY SLOPE] When you play this character and when he leaves play, each opponent chooses and discards a card.',
            hideFromPanel: true,
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 1
            }))
        });

        registrar.addTriggeredAbility({
            title: '[SLIPPERY SLOPE] When you play this character and when he leaves play, each opponent chooses and discards a card.',
            hideFromPanel: true,
            when: {
                onCardLeavesPlay: (event, context) => event.card === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 1
            }))
        });
    }
}
