import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import { ExertSystem } from '../gameSystems/ExertSystem';
import { MetaActionCost } from '../core/cost/MetaActionCost';
import type { SelectCostProperties } from './CostLibrary';
import { SelectCardSystem } from '../gameSystems/SelectCardSystem';


export class ExertCardCost<TCard extends Card = Card> extends MetaActionCost<AbilityContext<TCard>> {
    public constructor(properties: SelectCostProperties) {
        const exertSystem = new ExertSystem<AbilityContext<TCard>>({ isCost: true });
        super(
            new SelectCardSystem<AbilityContext<TCard>>({ immediateEffect: exertSystem, ...properties, isCost: true }),
            'Choose a card to Sing with'
        );
    }
}
