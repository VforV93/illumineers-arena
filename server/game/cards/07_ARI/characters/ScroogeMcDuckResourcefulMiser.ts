import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// TODO: PUT IT TO GOOD USE — "You may exert 4 items of yours to play this character for free."
// This alternate play cost requires a new PlayType and custom cost mechanism in PlayCardAction.
// It is not yet implemented; only the FORTUNE HUNTER when-played ability is functional.
export default class ScroogeMcDuckResourcefulMiser extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '154_ARI',
            internalName: 'scrooge mcduck_resourceful miser',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        // FORTUNE HUNTER — When you play this character, look at the top 4 cards of your deck.
        // You may reveal an item card and put it into your hand. Put the rest on the bottom of your deck in any order.
        registrar.addWhenPlayedAbility({
            title: '[FORTUNE HUNTER] When you play this character, look at the top 4 cards of your deck. You may reveal an item card and put it into your hand. Put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                searchCount: 4,
                cardCondition: (card) => card.isItem(),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                orderRemainingCards: true
            })
        });
    }
}
