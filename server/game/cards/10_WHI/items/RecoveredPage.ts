import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, RelativePlayer, TargetMode, WildcardZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class RecoveredPage extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '30_WHI',
            internalName: 'recovered page',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WHAT IS TO COME] When you play this item, look at the top 4 cards of your deck. You may reveal a character card and put it into your hand. Put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                searchCount: 4,
                cardCondition: (card) => card.isCharacter(),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({}),
                orderRemainingCards: true,
            })
        });

        registrar.addActionAbility({
            title: '[WHISPERED POWER] 1 <INK_COST>, Banish this item — Put the top card of your deck facedown under one of your characters or locations with Boost.',
            cost: [
                AbilityHelper.costs.abilityActivationResourceCost(1),
                AbilityHelper.costs.defeatSelf()
            ],
            targetResolver: {
                cardTypeFilter: [CardType.Character, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.hasSomeKeyword(KeywordName.Boost),
                immediateEffect: AbilityHelper.immediateEffects.putCardUnder()
            }
        });
    }
}
