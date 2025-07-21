import type { Card } from '../core/card/Card';
import { InkCost } from './InkCost';

/**
 * Represents a ink cost for triggering an ability.
 * Specifically should only be used for _ability costs_, not effects. E.g., is not used for In Debt to Crimson Dawn.  TODO: update here
 */
export class AbilityInkCost extends InkCost<Card> {
    public readonly isPlayCost = false;
}
