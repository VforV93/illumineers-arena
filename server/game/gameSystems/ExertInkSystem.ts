import type { AbilityContext } from '../core/ability/AbilityContext';
import type { MsgArg } from '../core/chat/GameChat';
import { EventName, GameStateChangeRequired } from '../core/Constants';
import type { IPlayerTargetSystemProperties } from '../core/gameSystem/PlayerTargetSystem';
import { PlayerTargetSystem } from '../core/gameSystem/PlayerTargetSystem';
import type { Player } from '../core/Player';
import * as Helpers from '../core/utils/Helpers';

export interface IExertInkProperties extends IPlayerTargetSystemProperties {
    amount: number;
}

export class ExertInkSystem<TContext extends AbilityContext = AbilityContext> extends PlayerTargetSystem<TContext, IExertInkProperties> {
    public override readonly name = 'payResourceCost';
    public override readonly eventName = EventName.OnExhaustResources;

    public override eventHandler(event): void {
        event.player.exertInks(event.amount);
    }

    public override getEffectMessage(context: TContext): [string, MsgArg[]] {
        const properties = this.generatePropertiesFromContext(context);

        if (Helpers.asArray(properties.target).length === 1 && Helpers.asArray(properties.target)[0] === context.player) {
            return ['pay {0} ink', [String(properties.amount)]];
        }

        return ['make {0} pay {1} ink', [this.getTargetMessage(properties.target, context), String(properties.amount)]];
    }

    public override getCostMessage(context: TContext): [string, any[]] {
        const properties = this.generatePropertiesFromContext(context);

        return ['exerting {1} ink', [properties.amount]];
    }

    public override canAffectInternal(player: Player, context: TContext, additionalProperties: Partial<IExertInkProperties> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        return properties.amount > 0 &&
          player.readyInksCount > 0 &&
          super.canAffectInternal(player, context, additionalProperties, mustChangeGameState) &&
            player.readyInksCount >= properties.amount;
    }

    protected override addPropertiesToEvent(event, player: Player, context: TContext, additionalProperties: Partial<IExertInkProperties>): void {
        const { amount } = this.generatePropertiesFromContext(context, additionalProperties);
        super.addPropertiesToEvent(event, player, context, additionalProperties);
        event.amount = amount;
    }
}
