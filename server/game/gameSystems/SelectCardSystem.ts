import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import type { RelativePlayer } from '../core/Constants';
import { type MetaEventName } from '../core/Constants';
import { GameStateChangeRequired } from '../core/Constants';
import { CardTargetSystem, emitOnCardTargetEvent, type ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import { CardLastingEffectSystem } from './CardLastingEffectSystem';
import type { GameEvent } from '../core/event/GameEvent';
import { CardTargetResolver } from '../core/ability/abilityTargets/CardTargetResolver';
import * as Helpers from '../core/utils/Helpers';
import type { Player } from '../core/Player';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import type { ICardTargetResolver } from '../TargetInterfaces';
import type { MsgArg } from '../core/chat/GameChat';

export type ISelectCardProperties<TContext extends AbilityContext = AbilityContext> = ICardTargetSystemProperties
  & Helpers.DistributiveOmit<ICardTargetResolver<TContext>, 'immediateEffect'>
  & Required<Pick<ICardTargetResolver<TContext>, 'immediateEffect'>>
  & {
      player?: RelativePlayer;
      cancelHandler?: () => void;
      optional?: boolean;
      name?: string;
      effect?: string;
      effectArgs?: (context) => string[];
  };

/**
 * A wrapper system for adding a target selection prompt around the execution the wrapped system.
 * Functions the same as a targetResolver and used in situations where one can't be created (e.g., costs).
 */
export class SelectCardSystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, ISelectCardProperties<TContext>> {
    public override readonly name: string = 'selectCard';
    public override readonly eventName: MetaEventName.SelectCard;
    protected override readonly defaultProperties: Partial<ISelectCardProperties<TContext>> = {
        cardCondition: () => true,
        optional: false,
    };

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    public eventHandler(event): void { }

    public override getEffectMessage(context: TContext): [string, any[]] {
        const { target, effect, effectArgs } = this.generatePropertiesFromContext(context);
        if (effect) {
            return [effect, effectArgs ? effectArgs(context) : []];
        }
        return ['choose a target for {0}', [target]];
    }

    public override generatePropertiesFromContext(context: TContext, additionalProperties: Partial<ISelectCardProperties<TContext>> = {}) {
        const properties = super.generatePropertiesFromContext(context, additionalProperties);

        if (!properties.name) {
            properties.name = properties.isCost ? 'cost' : 'target';
        }

        return properties;
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<ISelectCardProperties<TContext>> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        const targetResolver = this.generateTargetResolver(context, additionalProperties, mustChangeGameState);
        return targetResolver.canTarget(card, context);
    }

    public override hasLegalTarget(context: TContext, additionalProperties: Partial<ISelectCardProperties<TContext>> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        const targetResolver = this.generateTargetResolver(context, additionalProperties, mustChangeGameState);
        return targetResolver.hasLegalTarget(context);
    }

    /** Returns all cards that can be legally selected (e.g. legal singers for a Sing cost). */
    public getAllLegalTargets(context: TContext, additionalProperties: Partial<ISelectCardProperties<TContext>> = {}): Card[] {
        const targetResolver = this.generateTargetResolver(context, additionalProperties);
        return targetResolver.getAllLegalTargets(context);
    }

    public override queueGenerateEventGameSteps(events: GameEvent[], context: TContext, additionalProperties: Partial<ISelectCardProperties<TContext>> = {}): void {
        if (!this.hasLegalTarget(context, additionalProperties)) {
            return;
        }

        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        const canCancel = properties.cancelHandler != null;
        // When used inside ChooseModalEffectsSystem with amountOfChoices > 1, the caller opens the event window
        // for the same events; we must not open again or we get duplicate windows and double triggers.
        const callerOpensEventWindow = (additionalProperties as any)?.callerOpensEventWindow === true;
        if (callerOpensEventWindow) {
            (context as any).callerOpensEventWindow = true;
        }

        const targetResolver = this.generateTargetResolver(context, additionalProperties);
        const targetResults = context.ability?.getDefaultTargetResults(context, canCancel) ?? {
            canIgnoreAllCosts: false,
            cancelled: false,
            payCostsFirst: false,
            delayTargeting: null,
            canCancel,
        };
        targetResolver.resolve(context, targetResults);

        context.game.queueSimpleStep(() => {
            if (!targetResults.cancelled) {
                if (!properties.isCost) {
                    this.addOnSelectEffectMessage(context, properties);
                }

                // Emit OnCardTarget for each selected card so abilities like Vanish trigger when
                // an opponent's action targets a character via selectCard (e.g. chooseModalEffects).
                // Skip when immediateEffect is CardLastingEffectSystem - it uses the parent's queueGenerateEventGameSteps
                // and adds OnCardTarget itself (avoids duplicate). Other CardTargetSystem subclasses like
                // DistributeHealingSystem override queueGenerateEventGameSteps and do NOT add OnCardTarget.
                const selectedCards = context.targets[properties.name];
                const immediateEffectAddsOnCardTarget = properties.immediateEffect instanceof CardLastingEffectSystem;
                if (!immediateEffectAddsOnCardTarget && selectedCards != null && context.source?.isCard?.()) {
                    for (const card of Helpers.asArray(selectedCards)) {
                        emitOnCardTargetEvent(events, card, context, true);
                    }
                }

                // So immediateEffect (e.g. DistributeHealingSystem) restricts to selected cards only, like targetResolver flow
                properties.immediateEffect.setDefaultTargetFn((ctx) => ctx.targets[properties.name]);
                (context as any).targetsFromSelectCard = true;
                properties.immediateEffect.queueGenerateEventGameSteps(events, context, additionalProperties);
                // When we add events asynchronously (after user selects), we must open the window here—callers
                // check events.length before the user has selected, so they never open. Do NOT open when we're a
                // cost: AbilityResolver.payCosts() will open costResults.events, so opening here would double-open.
                // Do NOT open when caller (e.g. ChooseModalEffectsSystem with amountOfChoices > 1) opens the window.
                if (events.length > 0 && !properties.isCost && !(context as any).callerOpensEventWindow) {
                    // mark to defer ifYouDo/ifYouDoNot resolution until this window resolves
                    (context as any).deferIfYouDoSubStep = true;
                    context.game.queueSimpleStep(
                        () => {
                            const window = context.game.openEventWindow(events);
                            // If the parent ability has ifYouDo/ifYouDoNot, set the sub-ability step so it evaluates
                            // based on the events that actually resolved here (e.g., return-to-hand), preventing
                            // false ifYouDoNot on async selectCard flows (MadamMim).
                            const ability = context.ability as any;
                            if (ability?.getSubAbilityStepContext && (ability.properties?.ifYouDo || ability.properties?.ifYouDoNot)) {
                                window.setSubAbilityStep((resolvedEvents) =>
                                    ability.getSubAbilityStepContext(context, resolvedEvents ?? [])
                                );
                            }
                        },
                        `Open event window for select card immediate effect "${properties.name}"`
                    );
                }
            } else {
                properties.cancelHandler?.();
            }
        }, `Execute immediate effect for select card system "${properties.name}"`);
    }

    private addOnSelectEffectMessage(
        context: TContext,
        properties: ISelectCardProperties<TContext>
    ) {
        const [effectMessage, effectArgs] = properties.immediateEffect.getEffectMessage(context);

        if (!effectMessage) {
            return;
        }

        const messageArgs: MsgArg[] = [context.player, ' uses ', context.source, ' to ', { format: effectMessage, args: effectArgs }];

        context.game.addMessage(`{${[...Array(messageArgs.length).keys()].join('}{')}}`, ...messageArgs);
    }

    public override hasTargetsChosenByPlayer(context: TContext, player: Player = context.player, additionalProperties: Partial<ISelectCardProperties<TContext>> = {}): boolean {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        if (properties.player === EnumHelpers.asRelativePlayer(context.player, player)) {
            return true;
        }

        return properties.immediateEffect.hasTargetsChosenByPlayer(context, player, additionalProperties);
    }

    private generateTargetResolver(context: TContext, additionalProperties: Partial<ISelectCardProperties<TContext>> = {}, mustChangeGameState?: GameStateChangeRequired): CardTargetResolver {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        const targetResolverProperties = { choosingPlayer: properties.player, mustChangeGameState, ...properties };
        if (properties.isCost) {
            targetResolverProperties.optional = false;
            targetResolverProperties.mustChangeGameState = GameStateChangeRequired.MustFullyResolve;
        } else if (properties.immediateEffect.isOptional(context)) {
            targetResolverProperties.optional = true;
        }

        if (targetResolverProperties.waitingPromptTitle == null && context.source.isCard()) {
            targetResolverProperties.waitingPromptTitle = `Waiting for opponent to use ${context.source.titleAndSubtitle}`;
        }

        return new CardTargetResolver(properties.name, targetResolverProperties, context.ability);
    }
}
