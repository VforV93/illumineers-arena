import type { AbilityContext } from '../ability/AbilityContext';
import type { Card } from '../card/Card';
import type Game from '../Game';
import { registerState } from '../state/class-decorators';
import type { IIncreaseOrDecreaseCostAdjusterProperties } from './CostAdjuster';
import { CostAdjuster, CostAdjustType } from './CostAdjuster';
import type { ICostAdjustmentResolutionProperties } from './CostInterfaces';
import { CostAdjustStage } from './CostInterfaces';

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class IncreaseCostAdjuster extends CostAdjuster {
    public constructor(
        game: Game,
        source: Card,
        properties: Omit<IIncreaseOrDecreaseCostAdjusterProperties, 'costAdjustType'>
    ) {
        const propsWithType: IIncreaseOrDecreaseCostAdjusterProperties = {
            ...properties,
            costAdjustType: CostAdjustType.Increase
        };
        super(game, source, CostAdjustStage.Increase_2, propsWithType);
    }

    protected override applyMaxAdjustmentAmount(card: Card, context: AbilityContext, result: ICostAdjustmentResolutionProperties): void {
        const amount = this.getAmount(card, this.source.controller, context);
        result.adjustedCost.applyStaticIncrease(amount);
    }
}
