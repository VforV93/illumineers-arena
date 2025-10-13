import type { AbilityContext } from '../ability/AbilityContext';
import type { Card } from '../card/Card';
import { TargetMode } from '../Constants';
import type { IBaseCardSelectorProperties } from './BaseCardSelector';
import { UnlimitedCardSelector } from './UnlimitedCardSelector';

export interface IConditionalUnlimetedCardSelectorProperties<TContext> extends IBaseCardSelectorProperties<TContext> {
    mode: TargetMode.ConditionalUnlimited;
    hasEnoughSelectedCondition?: (selectedCards: Card[], context: TContext) => boolean;
}

export class ConditionalUnlimitedCardSelector<TContext extends AbilityContext = AbilityContext> extends UnlimitedCardSelector<TContext> {
    private hasEnoughSelectedCondition: (selectedCards: Card[], context: TContext) => boolean;

    public constructor(properties: IConditionalUnlimetedCardSelectorProperties<TContext>) {
        super({ ...properties, mode: TargetMode.Unlimited });
        this.hasEnoughSelectedCondition = properties.hasEnoughSelectedCondition || (() => true);
    }

    public override hasEnoughSelected(selectedCards: Card[], context: TContext) {
        const superHasEnoughSelected = super.hasEnoughSelected(selectedCards, context);

        return superHasEnoughSelected && this.hasEnoughSelectedCondition(selectedCards, context);
    }
}