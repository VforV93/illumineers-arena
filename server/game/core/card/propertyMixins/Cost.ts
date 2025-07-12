import type { Card } from '../Card';

export interface ICardWithCostProperty extends Card {
    get printedCost(): number;
    get cost(): number;
}