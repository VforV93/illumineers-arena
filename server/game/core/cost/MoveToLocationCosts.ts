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

        this.afterPayHook = (event) => {
            const discount = event.context.costs.moveCostDiscount as IMoveCostDiscount | undefined;
            discount?.markUsed();
            event.context.costs.moveCostDiscount = null;
        };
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
     * Returns the base cost after applying the move-cost discount chosen by the player.
     * Player-level cost adjusters then run on top of this in the base class.
     */
    protected override getBaseResourceCost(context: AbilityContext): number {
        const selectedDiscount = (context.costs.moveCostDiscount as IMoveCostDiscount | undefined)?.amount ?? 0;
        return Math.max(this.resources - selectedDiscount, 0);
    }
}

export type IMoveCostDiscountProvider = Card & {
    getMoveCostDiscount?: (context: AbilityContext, target: Card) => IMoveCostDiscount | null;
};
