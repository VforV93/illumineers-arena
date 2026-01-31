import type { AbilityContext } from '../core/ability/AbilityContext';
import type { GainLoreType, RelativePlayer } from '../core/Constants';
import { EventName, GameStateChangeRequired } from '../core/Constants';
import type { IPlayerTargetSystemProperties } from '../core/gameSystem/PlayerTargetSystem';
import { PlayerTargetSystem } from '../core/gameSystem/PlayerTargetSystem';
import type { Player } from '../core/Player';
import * as Helpers from '../core/utils/Helpers';

export interface IGainLoreProperties<TContext extends AbilityContext = AbilityContext> extends IPlayerTargetSystemProperties {
    type: GainLoreType;
    controller?: Player | RelativePlayer;
    loreAmount: number;

    /**
     * Overrides the default lore quested by the quester. By default, a character quests lore equal to its questValue.
     */
    questerQuestLoreOverride?: (context: TContext) => number;
}

// export class GainLoreSystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, IGainLoreProperties<TContext>> {
export class GainLoreSystem<TContext extends AbilityContext = AbilityContext, TProperties extends IGainLoreProperties = IGainLoreProperties> extends PlayerTargetSystem<TContext, TProperties> {
    public override readonly name = 'gainLore';
    public override readonly eventName = EventName.OnGainLore;

    public eventHandler(event): void {
        const eventLoreAmount = event.loreAmount;

        const players = Helpers.asArray(event.player);
        let actualLoreChange = 0;
        for (const player of players) {
            const loreBefore = player.lore;
            player.addLore(eventLoreAmount);
            actualLoreChange += player.lore - loreBefore;
            event.context.game.addMessage('{0} gains {1} lore', player, eventLoreAmount);
        }
        event.actualLoreChange = actualLoreChange;
    }

    protected override addPropertiesToEvent(event, player: Player, context: TContext, additionalProperties: Partial<TProperties>): void {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        const loreAmount = properties.questerQuestLoreOverride
            ? properties.questerQuestLoreOverride(event.context)
            : properties.loreAmount;

        super.addPropertiesToEvent(event, player, context, additionalProperties);
        event.loreAmount = loreAmount;
        event.actualLoreChange = 0;
    }

    public override defaultTargets(context: TContext): Player[] {
        return [context.source.controller];
    }

    public override canAffectInternal(player: Player, context: TContext, additionalProperties: Partial<TProperties> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        return properties.loreAmount !== 0 && super.canAffectInternal(player, context, additionalProperties, mustChangeGameState);
        // if (player.hasRestriction(AbilityRestriction.GainLore)) {return false;}  TODO: for sure not here!
    }

    public override getEffectMessage(context: TContext): [string, any[]] {
        const nothing = 0;
        return ['gain {0} lore', [nothing]];
    }
}