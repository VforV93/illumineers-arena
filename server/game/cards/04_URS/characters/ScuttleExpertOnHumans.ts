import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LET ME SEE When you play this character, look at the top 4 cards of your deck. You may reveal an item card and put it into your hand. Put the rest on the bottom of your deck in any order.
// flavor_text: Wow. This is special. This is very, very unusual.

export default class ScuttleExpertOnHumans extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '154_URS',
            internalName: 'scuttle_expert on humans',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[LET ME SEE] When you play this character, look at the top 4 cards of your deck. You may reveal an item card and put it into your hand. Put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                searchCount: 4,
                cardCondition: (card) => card.isItem(),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                orderRemainingCards: true,
            }),
        });
    }
}
