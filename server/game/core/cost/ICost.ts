import type { InkCost } from '../../costs/InkCost';
import type { AbilityContext } from '../ability/AbilityContext';
import type { GameEvent } from '../event/GameEvent';
import type { GameSystem } from '../gameSystem/GameSystem';
import type { Player } from '../Player.js';
import type { IAbilityCostAdjustmentProperties } from './CostInterfaces';

export interface ICostResult {
    canCancel: boolean;
    cancelled: boolean;
    events: GameEvent[];
    playCosts: boolean;
    triggerCosts: boolean;

    /** Populated by InkCost.resolve() during the evaluate pass; consumed by queueGameStepsForAdjustmentsAndPayment(). */
    costAdjustments?: IAbilityCostAdjustmentProperties;
}

export interface ICost<TContext extends AbilityContext = AbilityContext> {
    canPay(context: TContext): boolean;

    gameSystem?: GameSystem<TContext>;
    activePromptTitle?: string;

    selectCardName?(player: Player, cardName: string, context: TContext): boolean;
    promptsPlayer?: boolean;
    isPlayCost?: boolean;
    canIgnoreForTargeting?: boolean;

    getActionName?(context: TContext): string;
    getCostMessage?(context: TContext): [string, any[]];
    hasTargetsChosenByInitiatingPlayer?(context: TContext): boolean;

    /**
     * Two-pass payment method.
     * Implementations push events into `events`; called by AbilityResolver.payCosts() per cost.
     * For non-InkCost costs (GameSystemCost, MetaActionCost, etc.) this should push payment events
     * or queue game steps as before.
     */
    queueGameStepsForAdjustmentsAndPayment(events: GameEvent[], context: TContext, result: ICostResult): void;

    /**
     * Evaluate pass: check affordability and store adjuster context in `result.costAdjustments`.
     * Optional — non-ink costs that don't need an evaluate pass can omit this.
     */
    resolve?(context: TContext, result: ICostResult): void;

    payEvents?(context: TContext): GameEvent[];
    pay?(context: TContext): void;

    isInkCost(): this is InkCost;
    isMetaActionCost?(): boolean;
}
