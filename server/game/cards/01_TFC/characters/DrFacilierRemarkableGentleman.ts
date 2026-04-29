import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DREAMS MADE REAL Whenever you play a song, you may look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.

export default class DrFacilierRemarkableGentleman extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '39_TFC',
            internalName: 'dr. facilier_remarkable gentleman',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DREAMS MADE REAL] Whenever you play a song, you may look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller && event.card.isSong(),
            },
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                activePromptTitle: 'Choose a card to put on the top of your deck.',
                searchCount: 2,
                selectCount: 1,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
            }),
        });
    }
}
