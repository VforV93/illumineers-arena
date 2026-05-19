import type { AbilityContext } from '../ability/AbilityContext';
import type { IAbilityLimit } from '../ability/AbilityLimit';
import type { Card } from '../card/Card';
import type { CardTypeFilter, PlayType } from '../Constants';
import { WildcardCardType } from '../Constants';
import { GameObjectBase, type IGameObjectBaseState } from '../GameObjectBase';
import type Game from '../Game';
import type { Player } from '../Player';
import { registerStateBase } from '../state/class-decorators';
import * as EnumHelpers from '../utils/EnumHelpers';
import type { ICostAdjustEvaluationIntermediateResult, ICostAdjustmentResolutionProperties, ICostAdjustTriggerResult } from './CostInterfaces';
import type { CostAdjustStage } from './CostInterfaces';

export enum CostAdjustType {
    Increase = 'increase',
    Decrease = 'decrease',
    Free = 'free',
    ModifyPayStage = 'modifyPayStage'
}

export interface ICostAdjusterPropertiesBase {

    /** The type of cards that can be reduced */
    cardTypeFilter?: CardTypeFilter;

    /** The type of cost adjustment */
    costAdjustType: CostAdjustType;

    /** The number of cost reductions permitted. Defaults to unlimited. */
    limit?: IAbilityLimit;

    /** Conditional card matching for things like subtypes, etc. */
    match?: (card: Card, adjusterSource: Card) => boolean;

    /** Whether the cost adjuster should adjust activation costs for abilities. Defaults to false. */
    matchAbilityCosts?: boolean;

    /** If set, this adjuster only applies when the card is played with the specified PlayType (e.g. Shift only). */
    playType?: PlayType;

    /** If the cost adjustment is related to attach targets, this creates a condition for the card being attached to */
    attachTargetCondition?: (attachTarget: Card, adjusterSource: Card, context: AbilityContext) => boolean;
}

export interface IIncreaseOrDecreaseCostAdjusterProperties extends ICostAdjusterPropertiesBase {
    costAdjustType: CostAdjustType.Increase | CostAdjustType.Decrease;

    /** The amount to adjust the cost by */
    amount?: number | ((card: Card, player: Player, context: AbilityContext) => number);
}

export interface IForFreeCostAdjusterProperties extends ICostAdjusterPropertiesBase {
    costAdjustType: CostAdjustType.Free;
}

export interface IModifyPayStageCostAdjusterProperties extends ICostAdjusterPropertiesBase {
    costAdjustType: CostAdjustType.ModifyPayStage;

    /** Function that receives the current cost and returns the modified cost */
    payStageAmount: (currentAmount: number) => number;
}

export type ICostAdjusterProperties =
  | IIncreaseOrDecreaseCostAdjusterProperties
  | IForFreeCostAdjusterProperties
  | IModifyPayStageCostAdjusterProperties;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ICostAdjusterState extends IGameObjectBaseState { }

@registerStateBase()
export abstract class CostAdjuster extends GameObjectBase<ICostAdjusterState> {
    public readonly costAdjustType: CostAdjustType;
    public readonly costAdjustStage: CostAdjustStage;

    protected readonly limit?: IAbilityLimit;

    private readonly amount?: number | ((card: Card, player: Player, context: AbilityContext) => number);
    private readonly match?: (card: Card, adjusterSource: Card) => boolean;
    private readonly cardTypeFilter?: CardTypeFilter;
    private readonly playType?: PlayType;
    private readonly attachTargetCondition?: (attachTarget: Card, adjusterSource: Card, context: AbilityContext<any>) => boolean;
    private readonly matchAbilityCosts: boolean;
    private _isCancelled = false;

    public constructor(
        game: Game,
        protected source: Card,
        costStage: CostAdjustStage,
        properties: ICostAdjusterProperties
    ) {
        super(game);
        this.costAdjustType = properties.costAdjustType;
        this.costAdjustStage = costStage;

        if (
            properties.costAdjustType === CostAdjustType.Increase ||
            properties.costAdjustType === CostAdjustType.Decrease
        ) {
            this.amount = properties.amount;
        }

        this.match = properties.match;
        this.cardTypeFilter = properties.cardTypeFilter ?? WildcardCardType.Any;
        this.playType = properties.playType ?? null;
        this.attachTargetCondition = properties.attachTargetCondition;

        this.limit = properties.limit;
        if (this.limit) {
            this.limit.registerEvents(game);
        }

        this.matchAbilityCosts = !!properties.matchAbilityCosts;
    }

    /**
     * Subclasses implement this to apply their specific adjustment to the cost tracker.
     * Called during both the evaluation pass and the trigger (apply) pass.
     */
    protected abstract applyMaxAdjustmentAmount(card: Card, context: AbilityContext, result: ICostAdjustmentResolutionProperties): void;

    /**
     * When the cost is already zero, the evaluate pass skips {@link applyMaxAdjustmentAmount} but still
     * records the adjuster in `matchingAdjusters`. The trigger pass must skip applying and limit tracking
     * the same way, or {@link markUsed} would fire for adjusters that did not change the cost.
     *
     * {@link CostAdjustType.Increase} is excluded: increases run first and must be able to raise a 0 base cost
     * (e.g. a free or discounted-to-zero card under a cost-increase effect).
     */
    protected shouldSkipApplyBecauseCostAlreadyZero(result: ICostAdjustmentResolutionProperties): boolean {
        if (this.costAdjustType === CostAdjustType.Increase) {
            return false;
        }
        return result.adjustedCost.value === 0;
    }

    // -------------------------------------------------------------------------
    // Evaluate pass
    // -------------------------------------------------------------------------

    /**
     * Called during the evaluation pass. If this adjuster can apply, registers it in
     * `evaluationResult.matchingAdjusters` and calls `applyMaxAdjustmentAmount` to update the cost.
     */
    public resolveCostAdjustment(card: Card, context: AbilityContext, evaluationResult: ICostAdjustEvaluationIntermediateResult): void {
        if (this._isCancelled || !this.canAdjust(card, context)) {
            return;
        }

        evaluationResult.matchingAdjusters.get(this.costAdjustStage).push(this);

        if (this.shouldSkipApplyBecauseCostAlreadyZero(evaluationResult)) {
            return;
        }

        this.applyMaxAdjustmentAmount(card, context, evaluationResult);
    }

    // -------------------------------------------------------------------------
    // Trigger (apply) pass
    // -------------------------------------------------------------------------

    /**
     * Called during the trigger (apply) pass. Applies the adjustment and tracks this adjuster
     * in `triggeredAdjusters` so limits can be incremented after payment.
     */
    public checkApplyCostAdjustment(card: Card, context: AbilityContext, triggerResult: ICostAdjustTriggerResult): void {
        if (this._isCancelled || !this.canAdjust(card, context)) {
            return;
        }

        if (this.shouldSkipApplyBecauseCostAlreadyZero(triggerResult)) {
            return;
        }

        triggerResult.triggeredAdjusters.add(this);
        this.applyMaxAdjustmentAmount(card, context, triggerResult);
    }

    // -------------------------------------------------------------------------
    // Shared helpers
    // -------------------------------------------------------------------------

    public canAdjust(card: Card, context: AbilityContext): boolean {
        if (this.limit && this.limit.isAtMax(this.source.controller)) {
            return false;
        }

        if (!context.ability.isPlayCardAbility() && !this.matchAbilityCosts) {
            return false;
        }

        if (this.playType && this.playType !== context.playType) {
            return false;
        }

        const cardType = card.type;

        return EnumHelpers.cardTypeMatches(cardType, this.cardTypeFilter) &&
          this.checkMatch(card) &&
          this.checkAttachTargetCondition(context);
    }

    protected getAmount(card: Card, player: Player, context: AbilityContext): number {
        return typeof this.amount === 'function' ? this.amount(card, player, context) : (this.amount ?? 1);
    }

    public markUsed(): void {
        this.limit?.increment(this.source.controller);
    }

    public isExpired(): boolean {
        return !!this.limit && this.limit.isAtMax(this.source.controller) && !this.limit.isRepeatable();
    }

    public cancel(): void {
        this._isCancelled = true;
    }

    public unregisterEvents(): void {
        this._isCancelled = true;
        this.limit?.unregisterEvents(this.game);
    }

    private checkMatch(card: Card) {
        return !this.match || this.match(card, this.source);
    }

    private checkAttachTargetCondition(context: AbilityContext) {
        if (!this.attachTargetCondition) {
            return true;
        }

        // Match pre-refactor behavior: ICanAdjustProperties.attachTarget was context.target.
        // Without a chosen attach/shift target, do not match — otherwise adjusters that only
        // gate on playType inside attachTargetCondition would apply to every play (cost runs
        // with the correct playType but target is still unset for non-shift plays).
        if (context.target == null) {
            return false;
        }

        return this.attachTargetCondition(context.target as Card, this.source, context);
    }
}
