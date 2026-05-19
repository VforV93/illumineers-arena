import type { AbilityContext } from '../ability/AbilityContext';
import type { Card } from '../card/Card';
import type Game from '../Game';
import { registerState } from '../state/class-decorators';
import type { IModifyPayStageCostAdjusterProperties } from './CostAdjuster';
import { CostAdjuster } from './CostAdjuster';
import type { ICostAdjustmentResolutionProperties } from './CostInterfaces';
import { CostAdjustStage } from './CostInterfaces';

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class ModifyPayStageCostAdjuster extends CostAdjuster {
    private readonly payStageAmountFn: (currentAmount: number) => number;

    public constructor(
        game: Game,
        source: Card,
        properties: IModifyPayStageCostAdjusterProperties
    ) {
        super(game, source, CostAdjustStage.PayStage_1, properties);
        this.payStageAmountFn = properties.payStageAmount;
    }

    protected override applyMaxAdjustmentAmount(_card: Card, _context: AbilityContext, result: ICostAdjustmentResolutionProperties): void {
        const modifiedAmount = this.payStageAmountFn(result.adjustedCost.value);
        result.adjustedCost.setRemainingToDiscountedValue(modifiedAmount);
    }
}
