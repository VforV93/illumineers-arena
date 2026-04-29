import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: COLORFUL TACTICS When you play this character, look at the top 3 cards of your deck and put them back in any order.
// flavor_text: If you want to find something hidden, get someone who's an expert at hiding.

export default class PascalInquisitivePet extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '151_URS',
            internalName: 'pascal_inquisitive pet',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[COLORFUL TACTICS] When you play this character, look at the top 3 cards of your deck and put them back in any order.',
            immediateEffect: AbilityHelper.immediateEffects.displayCardsForOrdering((context) => ({
                displayCards: context.player.drawDeck.slice(0, 3),
                source: context.source,
                activePromptTitle: 'Put the top 3 cards of your deck back in any order',
                orderedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
            })),
        });
    }
}
