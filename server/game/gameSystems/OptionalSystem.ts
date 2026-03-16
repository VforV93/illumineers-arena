import type { AbilityContext } from '../core/ability/AbilityContext';
import { GameStateChangeRequired, MetaEventName, RelativePlayer } from '../core/Constants';
import type { GameEvent } from '../core/event/GameEvent';
import type { GameSystem, IGameSystemProperties } from '../core/gameSystem/GameSystem';
import { AggregateSystem } from '../core/gameSystem/AggregateSystem';
import type { Player } from '../core/Player';
import type { Card } from '../core/card/Card';
import { PromptType } from '../core/gameSteps/PromptInterfaces';
import type { MsgArg } from '../core/chat/GameChat';

export interface IOptionalSystemProperties<TContext extends AbilityContext = AbilityContext> extends IGameSystemProperties {
    playerChoosingOptional: RelativePlayer;
    title: string;
    innerSystem: GameSystem<TContext>;
}

export class OptionalSystem<TContext extends AbilityContext = AbilityContext> extends AggregateSystem<TContext, IOptionalSystemProperties<TContext>> {
    public override readonly eventName = MetaEventName.Optional;

    public override getInnerSystems(properties: IOptionalSystemProperties<TContext>) {
        return [properties.innerSystem];
    }

    public override getEffectMessage(context: TContext, additionalProperties: Partial<IOptionalSystemProperties<TContext>> = {}): [string, any[]] {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        const [format, args] = properties.innerSystem.getEffectMessage(context);

        if (properties.playerChoosingOptional === RelativePlayer.Opponent) {
            // When the opponent chooses, use "let {0} choose whether to ..." so the message reads correctly
            // e.g. "Order66 uses Kuzco to let ThisIsTheWay choose whether to draw a card"
            if (format === 'make {0} draw {1}' && args[0] === context.player.opponent) {
                return ['let {0} choose whether to draw {1}', [context.player.opponent, args[1]]];
            }
            return [`let {0} choose whether to ${format}`, [context.player.opponent, ...args]];
        }

        return [`choose if they want to ${format}`, args];
    }

    private buildOptionalMessage(
        context: TContext,
        playerChoosingOptional: RelativePlayer,
        effectMessage: string,
        effectArgs: any[],
        choseToTrigger: boolean
    ): MsgArg[] {
        if (playerChoosingOptional === RelativePlayer.Opponent) {
            // When the opponent chooses, simplify "make {0} draw {1}" to "draw {1}" when {0} is the opponent
            let [simplifiedFormat, simplifiedArgs] = [effectMessage, effectArgs];
            if (effectMessage === 'make {0} draw {1}' && effectArgs[0] === context.player.opponent) {
                simplifiedFormat = 'draw {0}';
                simplifiedArgs = [effectArgs[1]];
            }
            const choiceVerb = choseToTrigger ? 'chooses to' : 'chooses not to';
            return [
                context.player,
                ' uses ',
                context.source,
                '. ',
                context.player.opponent,
                ` ${choiceVerb} `,
                { format: simplifiedFormat, args: simplifiedArgs }
            ];
        }
        const choiceVerb = choseToTrigger ? 'choose to' : 'choose not to';
        return [
            context.player,
            ' uses ',
            context.source,
            ' to ',
            { format: `${choiceVerb} ${effectMessage}`, args: effectArgs }
        ];
    }

    public override canAffectInternal(target: Player | Card, context: TContext, additionalProperties: Partial<IOptionalSystemProperties<TContext>> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        return properties.innerSystem.canAffect(target, context, additionalProperties, mustChangeGameState);
    }

    public override hasLegalTarget(context: TContext, additionalProperties: Partial<IOptionalSystemProperties<TContext>> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        return properties.innerSystem.hasLegalTarget(context, additionalProperties, mustChangeGameState);
    }

    public override queueGenerateEventGameSteps(events: GameEvent[], context: TContext, additionalProperties: Partial<IOptionalSystemProperties<TContext>> = {}): void {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        const player = properties.playerChoosingOptional === RelativePlayer.Opponent ? context.player.opponent : context.player;
        context.game.promptWithHandlerMenu(player, {
            activePromptTitle: `Trigger the ability '${properties.title}' or pass`,
            waitingPromptTitle: `Waiting for opponent to resolve \`${properties.title}\` optional ability`,
            promptType: PromptType.ChooseModal,
            choices: ['Trigger', 'Pass'],
            gameObject: context.source.uuid,
            handlers: [
                () => {
                    context.game.queueSimpleStep(() => {
                        const [effectMessage, effectArgs] = properties.innerSystem.getEffectMessage(context);
                        const messageArgs = this.buildOptionalMessage(context, properties.playerChoosingOptional, effectMessage, effectArgs, true);
                        context.game.addMessage(`{${[...Array(messageArgs.length).keys()].join('}{')}}`, ...messageArgs);

                        // Create a new events array for the inner system
                        // Had to add this because the inner system was not generating events for the optional ability
                        // NB: it is different than forceteki/tcgengine
                        const innerEvents: GameEvent[] = [];
                        properties.innerSystem.queueGenerateEventGameSteps(innerEvents, context, additionalProperties);

                        // Open a new event window for these events
                        context.game.queueSimpleStep(() => {
                            context.game.openEventWindow(innerEvents);
                        }, `open event window for optional ${this.name}`);
                    }, `queue generate event game steps for ${this.name}`);
                },
                () => {
                    const [effectMessage, effectArgs] = properties.innerSystem.getEffectMessage(context);
                    const messageArgs = this.buildOptionalMessage(context, properties.playerChoosingOptional, effectMessage, effectArgs, false);
                    context.game.addMessage(`{${[...Array(messageArgs.length).keys()].join('}{')}}`, ...messageArgs);
                },
            ],
        });
    }

    public override hasTargetsChosenByPlayer(context: TContext, player: Player = context.player, additionalProperties: Partial<IOptionalSystemProperties<TContext>> = {}): boolean {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        return properties.innerSystem.hasTargetsChosenByPlayer(
            context,
            player,
            additionalProperties
        );
    }
}
