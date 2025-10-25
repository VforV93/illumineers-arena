import type { AbilityContext } from '../core/ability/AbilityContext';
import { EventName } from '../core/Constants';
import { PlayerTargetSystem, type IPlayerTargetSystemProperties } from '../core/gameSystem/PlayerTargetSystem';
import type { Player } from '../core/Player';


export interface IIncreaseNumInkableCardsProperties extends IPlayerTargetSystemProperties {
    amount: number;
}

export class IncreaseNumInkableCardsSystem<TContext extends AbilityContext = AbilityContext> extends PlayerTargetSystem<TContext, IIncreaseNumInkableCardsProperties> {
    public override readonly name = 'increaseNumInkableCards';
    public override readonly eventName = EventName.OnIncreaseNumInkableCards;

    public override eventHandler(event): void {
        event.player.increaseNumInkableCards(event.amount);
    }

    public override getEffectMessage(context: TContext): [string, any[]] {
        const properties = this.generatePropertiesFromContext(context);
        return ['increase the number of inkable cards by {0}', [properties.amount]];
    }

    protected override addPropertiesToEvent(event, player: Player, context: TContext, additionalProperties: Partial<IIncreaseNumInkableCardsProperties>): void {
        const { amount } = this.generatePropertiesFromContext(context, additionalProperties);
        super.addPropertiesToEvent(event, player, context, additionalProperties);
        event.amount = amount;
    }
}