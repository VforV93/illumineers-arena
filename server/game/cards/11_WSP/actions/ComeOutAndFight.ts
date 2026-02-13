import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType, WildcardZoneName } from '../../../core/Constants';
import type { ICardWithUnderZoneProperty } from '../../../core/card/propertyMixins/UnderZone';


export default class ComeOutAndFight extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '62_WSP',
            internalName: 'come out and fight!'
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Put all cards from under chosen character, item, or location on the bottom of their player\'s deck in a random order. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw(),
                AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: [CardType.Character, CardType.Item, CardType.Location],
                    zoneFilter: WildcardZoneName.AnyPlay,
                    cardCondition: (card) => card.canBeInPlay() && card.hasCardUnder(),
                    immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck((effectContext) => {
                        const chosen = effectContext.target ?? effectContext.targets?.['target'];
                        const chosenCard = Array.isArray(chosen) ? chosen[0] : chosen;
                        if (!chosenCard?.hasCardUnder?.()) {
                            return { target: [], shuffleMovedCards: true };
                        }
                        return {
                            target: (chosenCard as ICardWithUnderZoneProperty).getCardsUnder(),
                            shuffleMovedCards: true
                        };
                    })
                })
            ])
        });
    }
}