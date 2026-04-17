import type { AbilityContext } from '../ability/AbilityContext';
import { AbilityType } from '../Constants';
import type { Card } from '../card/Card';
import type { ICost, ICostResult } from './ICost';
import type { GameEvent } from '../event/GameEvent';
import { PromptType } from '../gameSteps/PromptInterfaces';
import { AbilityInkCost } from '../../costs/AbilityInkCost';

export interface IMoveCostDiscount {
    title: string;
    amount: number;
    markUsed: () => void;
}

export class MoveCostDiscountChoiceCost implements ICost<AbilityContext> {
    public constructor(
        private readonly getDiscount: (context: AbilityContext) => IMoveCostDiscount | null
    ) {}

    public canPay(context: AbilityContext): boolean {
        return !!this.getDiscount(context);
    }

    public isInkCost(): this is AbilityInkCost {
        return false;
    }

    public queueGameStepsForAdjustmentsAndPayment(_events: GameEvent[], context: AbilityContext, _result: ICostResult): void {
        const discount = this.getDiscount(context);
        if (!discount) {
            return;
        }

        context.game.promptWithHandlerMenu(context.player, {
            activePromptTitle: `Use ${discount.title} to pay ${discount.amount} less?`,
            waitingPromptTitle: `Waiting for opponent to choose whether to use ${discount.title}`,
            promptType: PromptType.ChooseModal,
            gameObject: context.source.uuid,
            choices: ['Trigger', 'Pass'],
            handlers: [
                () => {
                    context.costs.moveCostDiscount = discount;
                },
                () => {
                    context.costs.moveCostDiscount = null;
                }
            ]
        });
    }
}

export class MoveToLocationInkCost extends AbilityInkCost {
    public constructor(
        resources: number,
        private readonly getDiscount: (context: AbilityContext) => IMoveCostDiscount | null
    ) {
        super(AbilityType.Effect, resources);
        // Discount limit is applied in {@link MoveToLocationSystem.eventHandler} after the move resolves.
        // Doing it in afterPayHook would run before AbilityResolver.resolveTargets(), so legality checks would
        // see the discount as already spent while ready ink is reduced, and the ability would cancel.
    }

    public override canPay(context: AbilityContext): boolean {
        if (!('printedCost' in context.source)) {
            return false;
        }

        const maximumDiscount = this.getDiscount(context)?.amount ?? 0;
        const minimumCost = Math.max(this.resources - maximumDiscount, 0);
        return context.player.readyInksCount >= minimumCost;
    }

    /**
     * Returns the base ink for move before player-level adjusters.
     *
     * - Before {@link MoveCostDiscountChoiceCost} runs, `context.costs.moveCostDiscount` is unset: the evaluate
     *   pass must assume the maximum discount (same as {@link canPay}) or affordability disagrees with the action.
     * - After the player chooses Trigger, the discount object is stored and used.
     * - After Pass, `moveCostDiscount` is explicitly `null` and the full move cost applies.
     */
    protected override getBaseResourceCost(context: AbilityContext): number {
        const applied = context.costs.moveCostDiscount as IMoveCostDiscount | null | undefined;
        let discountAmount: number;
        if (applied === null) {
            discountAmount = 0;
        } else if (applied !== undefined) {
            discountAmount = applied.amount;
        } else {
            discountAmount = this.getDiscount(context)?.amount ?? 0;
        }
        return Math.max(this.resources - discountAmount, 0);
    }
}

export type IMoveCostDiscountProvider = Card & {
    getMoveCostDiscount?: (context: AbilityContext, target: Card) => IMoveCostDiscount | null;
};

/**
 * Implemented by location cards that grant free movement to specific characters.
 * When {@link isMoveFreeForCharacter} returns true, no ink cost is charged and no
 * discount-choice prompt is shown.
 */
export type IFreeMoveCostLocation = Card & {
    isMoveFreeForCharacter?: (context: AbilityContext, character: Card) => boolean;
};
