import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import type { ICardWithUnderZoneProperty } from '../../../core/card/propertyMixins/UnderZone';
import { CardType, WildcardZoneName } from '../../../core/Constants';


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
            targetResolver: {
                cardTypeFilter: [CardType.Character, CardType.Item, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                // cardCondition: (card) => card.canBeInPlay() && card.hasCardUnder(),
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                    AbilityHelper.immediateEffects.moveToBottomOfDeck((effectContext) => ({
                        target: (effectContext.target as ICardWithUnderZoneProperty).getCardsUnder(),
                        shuffleMovedCards: true
                    })),
                    AbilityHelper.immediateEffects.draw()
                ])
            }
        });
    }
}
