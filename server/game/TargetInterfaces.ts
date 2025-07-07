import type { AbilityContext } from './core/ability/AbilityContext';
import type { Card } from './core/card/Card';
import type { CardTypeFilter, GameStateChangeRequired, RelativePlayer, RelativePlayerFilter, TargetMode, ZoneFilter } from './core/Constants';

// ********************************************** EXPORTED TYPES **********************************************
export type ICardTargetResolver<TContext extends AbilityContext> = ICardExactlyUpToTargetResolver<TContext>;

export type IActionTargetResolver<TContext extends AbilityContext = AbilityContext> = ICardTargetResolver<TContext>;

export type ICardTargetsResolver<TContext extends AbilityContext> = ICardTargetResolver<TContext> & { optional?: boolean };
export type IActionTargetsResolverInner<TContext extends AbilityContext = AbilityContext> = ICardTargetsResolver<TContext>;

export type IActionTargetsResolver<TContext extends AbilityContext = AbilityContext> = Record<string, IActionTargetsResolverInner<TContext>>;

export interface ITargetResolverBase<TContext extends AbilityContext> {
    activePromptTitle?: ((context: TContext) => string) | string;
    waitingPromptTitle?: string;
    appendToDefaultTitle?: string;

    // TODO: allow this be a concrete player object as well as a RelativePlayer enum
    /** Selects which player is choosing the target (defaults to the player controlling the source card) */
    choosingPlayer?: ((context: TContext) => RelativePlayer) | RelativePlayer;
    hideIfNoLegalTargets?: boolean;
    immediateEffect?: any;  // : GameSystem<TContext>;
    dependsOn?: string;
    mustChangeGameState?: GameStateChangeRequired;
}

export interface ITargetResolverBase<TContext extends AbilityContext> {
    activePromptTitle?: ((context: TContext) => string) | string;
    waitingPromptTitle?: string;
    appendToDefaultTitle?: string;

    // TODO: allow this be a concrete player object as well as a RelativePlayer enum
    /** Selects which player is choosing the target (defaults to the player controlling the source card) */
    choosingPlayer?: ((context: TContext) => RelativePlayer) | RelativePlayer;
    hideIfNoLegalTargets?: boolean;
    immediateEffect?: any;  // : GameSystem<TContext>;
    dependsOn?: string;
    mustChangeGameState?: GameStateChangeRequired;
}

// ********************************************** INTERNAL TYPES **********************************************
interface ICardTargetResolverBase<TContext extends AbilityContext> extends ITargetResolverBase<TContext> {
    cardTypeFilter?: CardTypeFilter | CardTypeFilter[];
    zoneFilter?: ZoneFilter | ZoneFilter[];
    cardCondition?: (card: Card, context?: TContext) => boolean;

    /** Filter cards by their controller */
    controller?: ((context: TContext) => RelativePlayerFilter) | RelativePlayerFilter;
}

interface ICardExactlyUpToTargetResolver<TContext extends AbilityContext> extends ICardTargetResolverBase<TContext> {
    mode: TargetMode.Exactly | TargetMode.UpTo;
    canChooseNoCards?: boolean;
    numCards: number;
    multiSelectCardCondition?: (card: Card, selectedCards: Card[], context?: TContext) => boolean;
}