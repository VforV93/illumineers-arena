import type { AbilityContext } from '../core/ability/AbilityContext';
import { EventName } from '../core/Constants';
import type { ICost, ICostResult } from '../core/cost/ICost';
import { GameEvent } from '../core/event/GameEvent';
import * as Contract from '../core/utils/Contract.js';
import type { CostAdjuster } from '../core/cost/CostAdjuster';
import type { Card } from '../core/card/Card';
import type {
    IAbilityCostAdjustmentProperties,
    ICostAdjustEvaluationIntermediateResult,
    ICostAdjustTriggerResult
} from '../core/cost/CostInterfaces';
import { CostAdjustStage } from '../core/cost/CostInterfaces';
import * as CostHelpers from '../core/cost/CostHelpers';
import { AdjustedCostEvaluator } from '../core/cost/evaluation/AdjustedCostEvaluator';
import { SimpleAdjustedCost } from '../core/cost/evaluation/SimpleAdjustedCost';

/**
 * Represents the resource (ink) cost of playing a card or activating an ability.
 * Uses a two-pass model:
 *   1. resolve()                              — evaluate pass: determine affordability and which adjusters apply
 *   2. queueGameStepsForAdjustmentsAndPayment() — trigger pass: apply adjustments and exhaust ink
 */
export abstract class InkCost<TCard extends Card = Card> implements ICost<AbilityContext<TCard>> {
    public readonly resources: number;

    /** Subclasses set this to distinguish play costs from ability costs. */
    public abstract readonly isPlayCost: boolean;

    /** Optional hook called after ink has been exerted. */
    protected afterPayHook?: ((event: any) => void) = null;

    public constructor(resources: number) {
        this.resources = resources;
    }

    public isInkCost(): this is InkCost {
        return true;
    }

    public isMetaActionCost(): boolean {
        return false;
    }

    // -------------------------------------------------------------------------
    // canPay
    // -------------------------------------------------------------------------

    public canPay(context: AbilityContext<TCard>): boolean {
        const minCost = this.getAdjustedCost(context);
        return context.player.readyInksCount >= minCost;
    }

    /** Returns the adjusted cost by running the evaluation pass. */
    public getAdjustedCost(context: AbilityContext<TCard>): number {
        return this.resolveCostAdjustments(context).adjustedCost.value;
    }

    // -------------------------------------------------------------------------
    // Evaluate pass
    // -------------------------------------------------------------------------

    /**
     * Evaluate pass. Checks affordability and stores adjuster context in `abilityCostResult.costAdjustments`.
     * If the cost cannot be paid, sets `abilityCostResult.cancelled = true`.
     */
    public resolve(context: AbilityContext<TCard>, abilityCostResult: ICostResult): void {
        const costAdjustmentEvaluation = this.resolveCostAdjustments(context);
        const availableInk = context.player.readyInksCount;

        if (costAdjustmentEvaluation.adjustedCost.value > availableInk) {
            abilityCostResult.cancelled = true;
        } else {
            abilityCostResult.costAdjustments = costAdjustmentEvaluation;
        }
    }

    /**
     * Runs through all cost adjusters by stage (in evaluation order) and builds up an
     * {@link ICostAdjustEvaluationIntermediateResult} with the final adjusted cost and which adjusters matched.
     */
    /**
     * Returns the base ink cost before player-level adjusters are applied.
     * Subclasses may override this to apply their own pre-adjuster discount (e.g. move cost discounts).
     */
    protected getBaseResourceCost(_context: AbilityContext<TCard>): number {
        return this.resources;
    }

    protected resolveCostAdjustments(context: AbilityContext<TCard>): ICostAdjustEvaluationIntermediateResult {
        const adjustersByStage = this.getCostAdjustersByStage(context);

        const evaluationResult: ICostAdjustEvaluationIntermediateResult = {
            adjustedCost: new AdjustedCostEvaluator(this.getBaseResourceCost(context)),
            adjustStage: CostAdjustStage.Increase_2,
            matchingAdjusters: new Map<CostAdjustStage, CostAdjuster[]>(
                CostHelpers.getCostAdjustStagesInEvaluationOrder().map((s) => [s, []])
            )
        };

        for (const stage of CostHelpers.getCostAdjustStagesInEvaluationOrder()) {
            evaluationResult.adjustStage = stage;
            for (const adjuster of adjustersByStage.get(stage) ?? []) {
                adjuster.resolveCostAdjustment(context.source, context, evaluationResult);
            }
        }

        return evaluationResult;
    }

    // -------------------------------------------------------------------------
    // Trigger (apply) pass
    // -------------------------------------------------------------------------

    /**
     * Trigger pass. Uses the pre-built adjuster context from the evaluate pass to apply
     * adjustments and queue the ink exhaustion event.
     */
    public queueGameStepsForAdjustmentsAndPayment(events: GameEvent[], context: AbilityContext<TCard>, abilityCostResult: ICostResult): void {
        Contract.assertNotNullLike(abilityCostResult.costAdjustments, 'Expected cost adjustment results to be populated before generating InkCost events');

        const costAdjustTriggerResult = this.initializeTriggerResult(abilityCostResult.costAdjustments, context);

        for (const stage of CostHelpers.getCostAdjustStagesInTriggerOrder()) {
            costAdjustTriggerResult.adjustStage = stage;
            for (const adjuster of costAdjustTriggerResult.matchingAdjusters.get(stage) ?? []) {
                adjuster.checkApplyCostAdjustment(context.source, context, costAdjustTriggerResult);
            }
        }

        context.game.queueSimpleStep(() => {
            if (!abilityCostResult.cancelled) {
                events.push(this.getExhaustResourceEvent(context, costAdjustTriggerResult));
            }
        }, `generate exhaust ink event for ${context.source.internalName}`);
    }

    /**
     * Builds the trigger-pass result object.
     * Starts from the base resource cost and replays stages in trigger order (same as evaluation)
     * so the final cost matches the evaluate pass without copying state.
     */
    protected initializeTriggerResult(evaluationResult: IAbilityCostAdjustmentProperties, context: AbilityContext<TCard>): ICostAdjustTriggerResult {
        return {
            adjustedCost: new SimpleAdjustedCost(this.getBaseResourceCost(context)),
            adjustStage: CostAdjustStage.Increase_2,
            matchingAdjusters: evaluationResult.matchingAdjusters,
            triggeredAdjusters: new Set<CostAdjuster>()
        };
    }

    // -------------------------------------------------------------------------
    // Adjuster collection
    // -------------------------------------------------------------------------

    /** Collects all player-level cost adjusters and groups them by stage. Subclasses may add more. */
    protected getCostAdjustersByStage(context: AbilityContext<TCard>): Map<CostAdjustStage, CostAdjuster[]> {
        const allAdjusters = context.player.getCostAdjusters();
        const byStage = new Map<CostAdjustStage, CostAdjuster[]>(
            CostHelpers.getCostAdjustStagesInEvaluationOrder().map((s) => [s, []])
        );

        for (const adjuster of allAdjusters) {
            byStage.get(adjuster.costAdjustStage)?.push(adjuster);
        }

        return byStage;
    }

    // -------------------------------------------------------------------------
    // Payment event
    // -------------------------------------------------------------------------

    protected getExhaustResourceEvent(context: AbilityContext<TCard>, adjustResult: ICostAdjustTriggerResult): GameEvent {
        return new GameEvent(EventName.OnExertInk, context, { amount: adjustResult.adjustedCost.value }, (event) => {
            const amount = adjustResult.adjustedCost.value;
            context.costs.resources = amount;

            // Mark used and remove expired adjusters
            for (const adjuster of adjustResult.triggeredAdjusters) {
                adjuster.markUsed();
                if (adjuster.isExpired()) {
                    event.context.player.removeCostAdjuster(adjuster);
                }
            }

            // DeepTrouble: per published rules "Ursula doesn't pay ink to play cards.
            // You only check to see if she has the amount of ink that would normally be needed
            // to play them." canPay() still gates affordability above; here we skip the actual
            // exert so her inkwell stays ready.
            if (!(event.context.player as any).isUrsula) {
                event.context.player.exertInks(amount);
            }

            if (this.afterPayHook) {
                this.afterPayHook(event);
            }
        });
    }
}
