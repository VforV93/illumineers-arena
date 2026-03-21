import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PeteGhostOfChristmasFuture extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '154_WSP',
            internalName: 'pete_ghost of christmas future',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[FOREBODING GLANCE] Whenever this character quests, look at a number of cards from the top of your deck equal to the number of cards under him. Put one into your hand and put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch((context) => ({
                revealSelected: false,
                selectCount: 1,
                searchCount: context.source.numberOfCardsUnder(),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                orderRemainingCards: true,
            }))
        });
    }
}