import type { AbilityContext } from '../core/ability/AbilityContext';
import type { MetaEventName } from '../core/Constants';
import * as Contract from '../core/utils/Contract';
import * as Helpers from '../core/utils/Helpers';
import * as ChatHelpers from '../core/chat/ChatHelpers';
import type { ISimultaneousOrSequentialSystemProperties } from './SimultaneousOrSequentialSystem';
import { ResolutionMode, SimultaneousOrSequentialSystem } from './SimultaneousOrSequentialSystem';
import type { GameEvent } from '../core/event/GameEvent';

export type ISequentialSystemProperties<TContext extends AbilityContext = AbilityContext> = ISimultaneousOrSequentialSystemProperties<TContext>;

export class SequentialSystem<TContext extends AbilityContext = AbilityContext> extends SimultaneousOrSequentialSystem<ISequentialSystemProperties<TContext>, TContext> {
    public override readonly eventName: MetaEventName.Sequential;

    public override getEffectMessage(context: TContext): [string, any[]] {
        const { gameSystems } = this.generatePropertiesFromContext(context);
        const legalSystems = gameSystems.filter((system) => system.hasLegalTarget(context));
        const message = ChatHelpers.formatWithLength(legalSystems.length, 'to ');
        return [message, legalSystems.map((system) => {
            const [format, args] = system.getEffectMessage(context);
            return [format, ...args];
        })];
    }

    public override queueGenerateEventGameSteps(events: GameEvent[], context: TContext, additionalProperties: Partial<ISequentialSystemProperties<TContext>> = {}): void {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        // Exit early if we are enforcing targeting and there are no targets (e.g. when the user picks "Choose nothing")
        if (properties.resolutionMode === ResolutionMode.AllGameSystemsMustBeLegal && !this.allTargetsLegal(context, additionalProperties) && Helpers.asArray(properties.target).length === 0) {
            return;
        }
        Contract.assertFalse(
            properties.resolutionMode === ResolutionMode.AllGameSystemsMustBeLegal && !this.allTargetsLegal(context, additionalProperties),
            `Attempting to trigger sequential system with enforceTargeting set to true, but not all game systems are legal. Systems: ${properties.gameSystems.map((gameSystem) => gameSystem.name).join(', ')}`
        );

        for (const gameSystem of properties.gameSystems) {
            // If it's a replacement effect, just add them to events and let the ReplacementEffectSystem handle them
            if (properties.replacementEffect === true) {
                gameSystem.queueGenerateEventGameSteps(
                    events,
                    context,
                    { ...additionalProperties, replacementEffect: true }
                );
            } else {
                // Create separate event windows for each game system so they resolve sequentially
                const systemEvents: GameEvent[] = [];

                if (properties.resolutionMode === ResolutionMode.AlwaysResolve) {
                    gameSystem.queueGenerateEventGameSteps(systemEvents, context, additionalProperties);
                } else {
                    if (gameSystem.hasLegalTarget(context, additionalProperties)) {
                        gameSystem.queueGenerateEventGameSteps(systemEvents, context, additionalProperties);
                    }
                }

                // Queue each system's events as a separate step so they resolve in order
                if (systemEvents.length > 0) {
                    context.game.queueSimpleStep(() => {
                        context.game.openEventWindow(systemEvents);
                    }, `resolve ${gameSystem.name} events`);
                }
            }
        }
    }
}
