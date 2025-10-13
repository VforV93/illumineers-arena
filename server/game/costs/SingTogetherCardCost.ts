import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import { ExertSystem } from '../gameSystems/ExertSystem';
import { MetaActionCost } from '../core/cost/MetaActionCost';
import { SelectCardSystem } from '../gameSystems/SelectCardSystem';
import { TargetMode, type CardTypeFilter, type RelativePlayerFilter } from '../core/Constants';

export interface ISingCardCostProperties {
    minSingValueRequired: number;
    cardTypeFilter?: CardTypeFilter | CardTypeFilter[];
    cardCondition?: (card: Card, context: AbilityContext) => boolean;
    controller?: ((context: AbilityContext) => RelativePlayerFilter) | RelativePlayerFilter;
    maxNumCardsFunc?: (context: AbilityContext) => number;
    multiSelectCardCondition?: (card: Card, selectedCards: Card[], context?: AbilityContext) => boolean;
}

export class SingTogetherCardCost<TCard extends Card = Card> extends MetaActionCost<AbilityContext<TCard>> {
    private minSingValueRequired: number;

    public constructor(properties: ISingCardCostProperties) {
        const exertSystem = new ExertSystem<AbilityContext<TCard>>({ isCost: true });

        const selectCardSystem = new SelectCardSystem<AbilityContext<TCard>>({
            immediateEffect: exertSystem,
            mode: TargetMode.ConditionalUnlimited,
            cardTypeFilter: properties.cardTypeFilter,
            cardCondition: properties.cardCondition,
            multiSelectCardCondition: properties.multiSelectCardCondition,
            controller: properties.controller,
            isCost: true,
            hasEnoughSelectedCondition: (selectedCards: Card[], context: AbilityContext<TCard>) => {
                const totalSingerValue = selectedCards.reduce((sum, card) => {
                    return sum + (card.isCharacter() ? card.getSingerValue() : 0);
                }, 0);
                return totalSingerValue >= properties.minSingValueRequired;
            }
        });

        super(
            selectCardSystem,
            `Choose characters with total cost ${properties.minSingValueRequired} or more to sing with`
        );

        this.minSingValueRequired = properties.minSingValueRequired;
    }
}
