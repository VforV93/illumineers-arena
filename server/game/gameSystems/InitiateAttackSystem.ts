import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';


export interface IInitiateAttackProperties<TContext extends AbilityContext = AbilityContext> {  // extends IAttackProperties  TODO !
    ignoredRequirements?: string[];
    attackerCondition?: (card: Card, context: TContext) => boolean;
    isAmbush?: boolean;
    allowExhaustedAttacker?: boolean;

    /** By default, the system will inherit the `optional` property from the activating ability. Use this to override the behavior. */
    optional?: boolean;
}