import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype, TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class LuckyRuntOfTheLitter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '160_ARI',
            internalName: 'lucky_runt of the litter',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[FOLLOW MY VOICE] Whenever this character quests, look at the top 2 cards of your deck. You may reveal any number of Puppy character cards and put them in your hand. Put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 2,
                searchCount: 2,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Puppy),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({}),
                orderRemainingCards: true,
            })
        });
    }
}
