import type { AbilityContext } from './core/ability/AbilityContext';
import type { Card, ICardVariant } from './core/card/Card';
import type { AbilityType, CardType, DamageModificationType, DamagePreventionScope, InkColor, PhaseName, PlayType, RelativePlayer, RelativePlayerFilter, StandardTriggeredAbilityType } from './core/Constants';
import { type CardTypeFilter, type EventName } from './core/Constants';
import type { Duration, KeywordName, ZoneFilter } from './core/Constants';
import type Game from './core/Game';
import type { DelayedEffectType } from './gameSystems/DelayedEffectSystem';
import type { Player } from './core/Player';
import type { OngoingCardEffect } from './core/ongoingEffect/OngoingCardEffect';
import type { OngoingPlayerEffect } from './core/ongoingEffect/OngoingPlayerEffect';
import type { DeckZone } from './core/zone/DeckZone';
import type { HandZone } from './core/zone/HandZone';
import type { InkwellZone } from './core/zone/InkwellZone';
import type { DiscardZone } from './core/zone/DiscardZone';
import type { IActionTargetResolver, IActionTargetsResolver, ITriggeredAbilityTargetResolver, ITriggeredAbilityTargetsResolver } from './TargetInterfaces';
import type { FormatMessage } from './core/chat/GameChat';
import type { IInitiateAttackProperties } from './gameSystems/InitiateAttackSystem';
import type { ICost } from './core/cost/ICost';
import type { TriggeredAbilityContext } from './core/ability/TriggeredAbilityContext';
import type { GameEvent } from './core/event/GameEvent';
import type { GameSystem } from './core/gameSystem/GameSystem';
import type { PlayerOrCardAbility } from './core/ability/PlayerOrCardAbility';
import type { ShiftZone } from './core/zone/Shift';
import type { CharacterZone } from './core/zone/CharacterZone';
import type { ItemZone } from './core/zone/ItemZone';
import type { LocationZone } from './core/zone/LocationZone';
import type { OutsideTheGameZone } from './core/zone/OutsideTheGameZone';
import type { ICharacterCard } from './core/card/propertyMixins/CharacterProperties';
import type { UnderZone } from './core/zone/Under';
import type { DamageSourceType } from './IDamageOrDefeatSource';
import type { IReplacementEffectSystemProperties } from './gameSystems/ReplacementEffectSystem';
import type { LorcanaGameFormat, MatchmakingType } from '../LorcanaGameFormat';
import type { Lobby } from '../gamenode/Lobby';

// ********************************************** EXPORTED TYPES **********************************************

/** Interface definition for addActionAbility */
export type ITriggeredAbilityProps<TSource extends Card = Card> = ITriggeredAbilityWhenProps<TSource> | ITriggeredAbilityAggregateWhenProps<TSource>;
export type IReplacementEffectAbilityProps<TSource extends Card = Card> = IReplacementEffectAbilityWhenProps<TSource> | IReplacementEffectAbilityAggregateWhenProps<TSource>;
export type IDamageModificationAbilityProps<TSource extends Card = Card> = Omit<IReplacementEffectAbilityBaseProps<TSource>, 'when' | 'onlyIfYouDoEffect'> & {
    modificationType: DamageModificationType;
    onlyFromPlayer?: RelativePlayer; // TSTODO - update to accept an array
    damageOfType?: DamageSourceType;

    /**
     * Which damage sources this ability can prevent.
     * - Dealt: only damage from DamageSystem (attacks, abilities that "deal" damage)
     * - Put: only damage from DamageCounterSystem ("put X damage counters")
     * - Both: prevent damage from either source (default)
     */
    damagePreventionScope?: DamagePreventionScope;
    amount?: number;
    replaceWithEffect?: GameSystem<TriggeredAbilityContext>;

    /**
     * This can be used to override the default assumption that modification applies to context.source
     * @param card
     * @param context
     * @returns True if the card meets the defined condition
     */
    shouldCardHaveDamageModification?: (card: Card, context?: TriggeredAbilityContext) => boolean;

    /**
     * This is used for damage modification that requires some other system to resolve before modifying the damage, such as defeating a unit
     */
    onlyIfYouDoEffect?: GameSystem<TriggeredAbilityContext<TSource>>;
};
export type IWhenQuestTriggeredAbilityProps<TSource extends Card = Card> = ITriggeredAbilityBaseProps<TSource>;
export type IWhenBanishTriggeredAbilityProps<TSource extends Card = Card> = ITriggeredAbilityBaseProps<TSource>;

export type IEffectAbilityProps<TSource extends Card = Card> = Exclude<IAbilityPropsWithSystems<AbilityContext<TSource>>, 'optional'> & {
    condition?: (context?: AbilityContext<TSource>) => boolean;
    cost?: ICost<AbilityContext<TSource>> | ICost<AbilityContext<TSource>>[] |
      ((context: AbilityContext<TSource>) => ICost<AbilityContext<TSource>> | ICost<AbilityContext<TSource>>[]);

    /**
     * If true, any player can trigger the ability. If false, only the card's controller can trigger it.
     */
    anyPlayer?: boolean;
    phase?: PhaseName | 'any';

    // If true, the action will not be automatically triggered when it's the only one available.
    requiresConfirmation?: boolean;
};

export interface IOngoingEffectProps<TTarget> {
    targetZoneFilter?: ZoneFilter;
    sourceZoneFilter?: ZoneFilter | ZoneFilter[];
    targetCardTypeFilter?: any;
    matchTarget?: TTarget | ((target: TTarget, context: AbilityContext) => boolean);
    duration?: Duration;
    condition?: (context: AbilityContext) => boolean;
    until?: WhenType;
    ability?: PlayerOrCardAbility;
    target?: TTarget | TTarget[];
    cannotBeCancelled?: boolean;
    optional?: boolean;
    delayedEffectType?: DelayedEffectType;
    isLastingEffect?: boolean;
}

/** Interface definition for addConstantAbility */
export interface IConstantAbilityProps<TSource extends Card = Card> {
    title: string;
    contextTitle?: (context: AbilityContext<TSource>) => string;
    sourceZoneFilter?: ZoneFilter | ZoneFilter[];

    /** A handler to enable or disable the ability's effects depending on game context */
    condition?: (context: AbilityContext<TSource>) => boolean;

    /** A handler to determine if a specific card is impacted by the ability effect */
    matchTarget?: (card: Card, context?: AbilityContext<TSource>) => boolean;
    targetController?: RelativePlayerFilter;
    targetZoneFilter?: ZoneFilter;
    targetCardTypeFilter?: CardTypeFilter | CardTypeFilter[];
    cardName?: string;
    uuid?: string;
    ongoingEffect: IOngoingEffectGenerator | IOngoingEffectGenerator[];
    abilityIdentifier?: string;

    /** See {@link IAbilityProps.hideFromPanel}. */
    hideFromPanel?: boolean;
    createCopies?: boolean;
    printedAbility?: boolean;

    /** If this is a gained ability, gives the source card that is giving the ability */
    gainAbilitySource?: Card;
}
export interface IStateListenerResetProperties {
    when: WhenType;
}

export type WhenType<TSource extends Card = Card> = Partial<Record<EventName, (event: any, context?: TriggeredAbilityContext<TSource>) => boolean>>;

// /** Ability types with gain contdition */ RELATED TO UPGRADECARD, maybe not needed?
// export type IConstantAbilityPropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = IConstantAbilityProps<TTarget> & IGainCondition<TSource>;
// export type ITriggeredAbilityPropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = ITriggeredAbilityProps<TTarget> & IGainCondition<TSource>;
// export type ITriggeredAbilityBasePropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = ITriggeredAbilityBaseProps<TTarget> & IGainCondition<TSource>;
// export type IEffectAbilityPropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = IEffectAbilityProps<TTarget> & IGainCondition<TSource>;
// export type IReplacementEffectAbilityPropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = IReplacementEffectAbilityProps<TTarget> & IGainCondition<TSource>;

export type ITriggeredAbilityPropsWithType<TSource extends Card = Card> = ITriggeredAbilityProps<TSource> & {
    type: AbilityType.Triggered;
};

// This was IActionAbilityPropsWithType ... IActionAbilityProps! Now converted to Effect because Action is a specific card in Lorcana
export type IEffectAbilityPropsWithType<TSource extends Card = Card> = IEffectAbilityProps<TSource> & {
    type: AbilityType.Effect;
};

export type IConstantAbilityPropsWithType<TSource extends Card = Card> = IConstantAbilityProps<TSource> & {
    type: AbilityType.Constant;
};

export type IReplacementEffectAbilityPropsWithType<TSource extends Card = Card> = IReplacementEffectAbilityProps<TSource> & {
    type: AbilityType.ReplacementEffect;
};

export type IDamageModificationEffectAbilityPropsWithType<TSource extends Card = Card> = IDamageModificationAbilityProps<TSource> & {
    type: AbilityType.DamageModification;
};

export interface IPlayRestrictionAbilityProps {
    title: string;
    restrictedActionCondition?: (context: AbilityContext, source: Card) => boolean;
}

export type IAbilityPropsWithType<TSource extends Card = Card> =
  ITriggeredAbilityPropsWithType<TSource> |
  IEffectAbilityPropsWithType<TSource> |
  IConstantAbilityPropsWithType<TSource> |
  IReplacementEffectAbilityPropsWithType<TSource> |
  IDamageModificationEffectAbilityPropsWithType<TSource>;

// exported for use in situations where we need to exclude "when" and "aggregateWhen"
export type ITriggeredAbilityBaseProps<TSource extends Card = Card> = IAbilityPropsWithSystems<TriggeredAbilityContext<TSource>> & {
    collectiveTrigger?: boolean;
    targetResolver?: ITriggeredAbilityTargetResolver<TriggeredAbilityContext<TSource>>;
    targetResolvers?: ITriggeredAbilityTargetsResolver<TriggeredAbilityContext<TSource>>;
    immediateEffect?: GameSystem<TriggeredAbilityContext<TSource>>;
    handler?: (context: TriggeredAbilityContext) => void;
    then?: ((context?: TriggeredAbilityContext<TSource>) => IThenAbilityPropsWithSystems<TriggeredAbilityContext<TSource>>) | IThenAbilityPropsWithSystems<TriggeredAbilityContext<TSource>>;
    ifYouDo?: ((context?: TriggeredAbilityContext<TSource>) => IAbilityPropsWithSystems<TriggeredAbilityContext<TSource>>) | IAbilityPropsWithSystems<TriggeredAbilityContext<TSource>>;
    ifYouDoNot?: ((context?: TriggeredAbilityContext<TSource>) => IAbilityPropsWithSystems<TriggeredAbilityContext<TSource>>) | IAbilityPropsWithSystems<TriggeredAbilityContext<TSource>>;
};

/** Interface definition for setActionAbility */
export type IActionAbilityProps<TSource extends Card = Card> = IAbilityPropsWithSystems<AbilityContext<TSource>>;
export type IBoostAbilityProps<TSource extends Card = Card> = IAbilityPropsWithSystems<AbilityContext<TSource>> & {
    boostCost: number;
};
export interface IOngoingPlayerEffectProps extends IOngoingEffectProps<Player> {
    targetController?: RelativePlayerFilter;
}

export interface IOngoingCardEffectProps extends IOngoingEffectProps<Card> {
    targetController?: RelativePlayer;
}

export type WhenTypeOrStandard<TSource extends Card = Card> = WhenType<TSource> & Partial<Record<StandardTriggeredAbilityType, true>>;

export type IOngoingCardOrPlayerEffectProps<TTarget extends Card | Player> = TTarget extends Card ? IOngoingCardEffectProps : IOngoingPlayerEffectProps;
export type IOngoingCardOrPlayerEffect<TTarget extends Card | Player> = TTarget extends Card ? OngoingCardEffect : OngoingPlayerEffect;

export type IOngoingCardOrPlayerEffectGenerator<TTarget extends Card | Player> = (game: Game, source: Card, props: IOngoingCardOrPlayerEffectProps<TTarget>) => IOngoingCardOrPlayerEffect<TTarget>;
export type IOngoingCardEffectGenerator = IOngoingCardOrPlayerEffectGenerator<Card>;
export type IOngoingPlayerEffectGenerator = IOngoingCardOrPlayerEffectGenerator<Player>;
export type IOngoingEffectGenerator = IOngoingCardEffectGenerator | IOngoingPlayerEffectGenerator;

export type IOngoingEffectFactory<TTarget> = IOngoingEffectProps<TTarget> & {
    ongoingEffect: any; // IOngoingEffectGenerator | IOngoingEffectGenerator[]
};

export type IThenAbilityPropsWithSystems<TContext extends AbilityContext> = IAbilityPropsWithSystems<TContext> & {
    thenCondition?: (context?: TContext) => boolean;
};

export type IIfYouDoAbilityPropsWithSystems<TContext extends AbilityContext> = IAbilityPropsWithSystems<TContext> & {
    ifYouDoCondition?: (context?: TContext) => boolean;
};

// TODO: since many of the files that use this are JS, it's hard to know if it's fully correct.
// for example, there's ambiguity between IAbilityProps and ITriggeredAbilityProps at the level of PlayerOrCardAbility
/** Base interface for triggered and action ability definitions */
export interface IAbilityProps<TContext extends AbilityContext> {
    title: string;
    zoneFilter?: ZoneFilter | ZoneFilter[];
    limit?: any;
    cardName?: string;

    /**
     * Cost required to be paid before the ability will activate. Can be a single cost, array of costs, or a function that returns cost(s).
     */
    cost?: ICost<TContext> | ICost<TContext>[] | ((context: TContext) => ICost<TContext> | ICost<TContext>[]);


    /**
     * Indicates if triggering the ability is optional (in which case the player will be offered the
     * 'Pass' button on resolution) or if it is mandatory
     */
    optional?: boolean;

    /**
     * If optional is true, indicates which player will make the choice to resolve the optional ability (defaults to RelativePlayer.Self)
     */
    playerChoosingOptional?: RelativePlayer;

    /**
     * Override the default 'Pass' button text
     */
    optionalButtonTextOverride?: string;

    /** Indicates which player can activate this ability (e.g. for Bounty abilities, it is the opponent) */
    // TODO: Update this property's interaction with SubSteps (then/ifYouDo) and the card A New Adventure
    canBeTriggeredBy?: RelativePlayerFilter;

    /** If this is a gained ability, gives the source card that is giving the ability */
    gainAbilitySource?: Card;

    printedAbility?: boolean;
    cannotTargetFirst?: boolean;

    /**
     * When true, {@link AbilityResolver} does not cancel the ability when it has target resolvers but
     * no legal targets for them. Prefer defining a {@link IAbilityProps.then} sub-step instead: the
     * resolver skips this cancellation automatically whenever {@link IAbilityProps.then} is set.
     * Use this flag only when you need the same behavior without a `then` clause. Defaults to false.
     */
    canResolveWithoutLegalTargets?: boolean;

    /**
     * If true, this ability is suppressed from the cardAbilities summary sent to the client
     * (the CardPanel display). The mechanical behavior is unchanged. Use when multiple registered
     * abilities are paired with a single unified `addPrintedTextAbility` entry for display.
     */
    hideFromPanel?: boolean;
    effect?: string;
    effectArgs?: EffectArg | ((context: TContext) => EffectArg);
    then?: ((context?: TContext) => IThenAbilityPropsWithSystems<TContext>) | IThenAbilityPropsWithSystems<TContext>;
    ifYouDo?: ((context?: TContext) => IIfYouDoAbilityPropsWithSystems<TContext>) | IIfYouDoAbilityPropsWithSystems<TContext>;
    ifYouDoNot?: ((context?: TContext) => IAbilityPropsWithSystems<TContext>) | IAbilityPropsWithSystems<TContext>;
}

export interface IAbilityPropsWithSystems<TContext extends AbilityContext> extends IAbilityProps<TContext> {
    targetResolver?: IActionTargetResolver<TContext>;
    targetResolvers?: IActionTargetsResolver<TContext>;
    immediateEffect?: GameSystem<TContext>;
    handler?: (context: TContext) => void;

    /**
     * Indicates that an attack should be triggered from a friendly unit.
     * Shorthand for `AbilityHelper.immediateEffects.attack(AttackSelectionMode.SelectAttackerAndTarget)`.
     * Can either be an {@link IInitiateAttackProperties} property object or a function that creates one from
     * an {@link AbilityContext}.
     */
    initiateAttack?: IInitiateAttackProperties | ((context: TContext) => IInitiateAttackProperties);

}
export interface ILastPlayedCard {
    setId: ISetId;
    cardType: CardType;
    actionId: string;  // player_id-lastActionId
    variant?: ICardVariant;
    playType: PlayType;
    inkColors: InkColor[];
}

export interface IClientUIProperties {
    lastPlayedCard?: ILastPlayedCard;

    /** Ordered list of animation events since the last player action. Cleared at the start of each new player action. */
    animationEvents: IAnimationEvent[];
}

// ─── Animation Event Types ────────────────────────────────────────────────────

export type AnimationEventType =
  | 'PLAY_CARD'
  | 'PLAY_ACTION'
  | 'DRAW_CARD'
  | 'CHALLENGE_DAMAGE'
  | 'GAIN_LORE'
    // Declared but not yet populated in Phase 1 — instrumented in later phases:
  | 'QUEST'
  | 'BANISH_CARD'
  | 'MOVE_CARD'
  | 'DEAL_DAMAGE'
  | 'PUT_DAMAGE_COUNTER'
  | 'REMOVE_DAMAGE'
  | 'INK_CARD'
  | 'REVEAL_CARD'
  | 'SHIFT_CHARACTER'
  | 'ABILITY_TRIGGERED'
  | 'TURN_START'
  | 'TURN_END'
  | 'GAME_OVER';

export interface IAnimationEventBase {

    /** Unique ID for deduplication on the client */
    id: string;
    type: AnimationEventType;

    /** Monotonically increasing per game, for ordering */
    sequence: number;
}

export interface IPlayCardAnimationEvent extends IAnimationEventBase {
    type: 'PLAY_CARD';
    payload: {
        playerId: string;
        cardId: string;
        cardDefinitionId: string;
        inkPaid: number;
        cardType: string;
    };
}

export interface IPlayActionAnimationEvent extends IAnimationEventBase {
    type: 'PLAY_ACTION';
    payload: {
        playerId: string;
        cardId: string;
        cardDefinitionId: string;
        inkPaid: number;
        playedAsSong: boolean;
        singerCardId?: string;
    };
}

export interface IDrawCardAnimationEvent extends IAnimationEventBase {
    type: 'DRAW_CARD';
    payload: {
        playerId: string;
        cardId: string;
        remainingDeckSize: number;
    };
}

export interface IChallengeDamageAnimationEvent extends IAnimationEventBase {
    type: 'CHALLENGE_DAMAGE';
    payload: {
        challengerId: string;
        challengedId: string;
        challengerBaseDamage: number;
        challengedBaseDamage: number;
        challengerResist: number;
        challengedResist: number;
    };
}

export interface IGainLoreAnimationEvent extends IAnimationEventBase {
    type: 'GAIN_LORE';
    payload: {
        playerId: string;
        amount: number;
        sourceCardId: string;
        newTotal: number;
    };
}

export interface IInkCardAnimationEvent extends IAnimationEventBase {
    type: 'INK_CARD';
    payload: {
        playerId: string;
        cardId: string;
    };
}

export interface IBanishCardAnimationEvent extends IAnimationEventBase {
    type: 'BANISH_CARD';
    payload: {
        cardId: string;
        cardDefinitionId: string;
        controllerId: string;
    };
}

export interface IRevealCardAnimationEvent extends IAnimationEventBase {
    type: 'REVEAL_CARD';
    payload: {
        cardId: string;
        cardDefinitionId: string;
        controllerId: string;
        revealedFromZone: string;
        sourceCardName: string | null;
    };
}

/** Union of all animation events. Add new variants as phases progress. */
export type IAnimationEvent =
  | IPlayCardAnimationEvent
  | IPlayActionAnimationEvent
  | IDrawCardAnimationEvent
  | IChallengeDamageAnimationEvent
  | IGainLoreAnimationEvent
  | IInkCardAnimationEvent
  | IBanishCardAnimationEvent
  | IRevealCardAnimationEvent;

export interface ISetId {
    set: string;
    number: number;
}

export type ISerializationError = Record<string, string>;

export interface IInkState {
    readyCount: number;
    exertedCount: number;
}

type ISafeSerializedType<T> = T | ISerializationError;
type ISafeSerializedArrayType<T> = (T | ISerializationError)[] | ISerializationError;

export interface ISerializedCardState {
    card: string;
    damage?: ISafeSerializedType<number>;
    parentCard?: ISafeSerializedType<string>;
    parentLocation?: ISafeSerializedType<string>;
    shiftedCharacters?: ISafeSerializedArrayType<string>;
    charactersIn?: ISafeSerializedArrayType<string>;
    cardsUnder?: string[];
    exerted?: ISafeSerializedType<boolean>;
    owner?: ISafeSerializedType<string>;
}

export interface IPlayerSerializedState {
    hand?: number | string[];
    inkwell?: ISafeSerializedType<number | IInkState> | ISafeSerializedArrayType<string | ISerializedCardState>;
    play?: ISafeSerializedArrayType<string | ISerializedCardState>;
    character?: ISafeSerializedArrayType<string | ISerializedCardState>;
    location?: ISafeSerializedArrayType<string | ISerializedCardState>;
    item?: ISafeSerializedArrayType<string | ISerializedCardState>;
    shift?: ISafeSerializedArrayType<string | ISerializedCardState>;
    discard?: ISafeSerializedArrayType<string>;
    deck?: ISafeSerializedType<number> | ISafeSerializedArrayType<string>;
    isFirstPlayer?: ISafeSerializedType<boolean>;
    lore?: number;
}

export interface ISerializedGameState {
    phase?: string;
    reportingPlayer?: ISafeSerializedType<IPlayerSerializedState>;
    opponent?: ISafeSerializedType<IPlayerSerializedState>;
    player1?: ISafeSerializedType<IPlayerSerializedState>;
    player2?: ISafeSerializedType<IPlayerSerializedState>;
    error?: string;
}

export type MessageText = string | (string | number)[];

export interface ISerializedMessage {
    date: Date;
    message: MessageText | { alert: { type: string; message: string | string[] } };
}

export interface ISerializedReportState {
    description: string;
    gameState: ISerializedGameState;
    reporter: {
        id: string;
        username: string;
        playerInGameState: string;
    };
    opponent: {
        id: string;
        username: string;
        playerInGameState: string;
    };
    lobbyId: string;
    timestamp: string;
    messages: ISerializedMessage[];
    gameStepsSinceLastUndo: string;
    gameId?: string;
    screenResolution?: { width: number; height: number } | null;
    viewport?: { width: number; height: number } | null;
    gameFormat: LorcanaGameFormat;
    matchType: MatchmakingType;
}

export interface ISerializedUndoFailureState {
    lobbyId: Lobby['id'];
    gameId: Game['id'];
    // settings: ISnapshotSettingsBase; // TODO: not implemented yet
    preUndoState: ISerializedGameState;
}

export interface IEventRegistration<Handler = () => void> {
    name: string;
    handler: Handler;
}

// ********************************************** INTERNAL TYPES **********************************************
interface IReplacementEffectAbilityBaseProps<TSource extends Card = Card> extends Omit<ITriggeredAbilityBaseProps<TSource>,
    'immediateEffect' | 'targetResolver' | 'targetResolvers' | 'handler'
> {
    replaceWith?: IReplacementEffectSystemProperties<TriggeredAbilityContext<TSource>>;
    onlyIfYouDoEffect?: GameSystem<TriggeredAbilityContext<TSource>>;
}

type ITriggeredAbilityWhenProps<TSource extends Card> = ITriggeredAbilityBaseProps<TSource> & {
    when: WhenTypeOrStandard<TSource>;
};

type ITriggeredAbilityAggregateWhenProps<TSource extends Card> = ITriggeredAbilityBaseProps<TSource> & {
    aggregateWhen: (events: GameEvent[], context: TriggeredAbilityContext) => boolean;
};

interface IReplacementEffectAbilityWhenProps<TSource extends Card> extends IReplacementEffectAbilityBaseProps<TSource> {
    when: WhenType<TSource>;
}

interface IReplacementEffectAbilityAggregateWhenProps<TSource extends Card> extends IReplacementEffectAbilityBaseProps<TSource> {
    aggregateWhen: (events: GameEvent[], context: TriggeredAbilityContext) => boolean;
}

interface IKeywordPropertiesBase {
    keyword: KeywordName;
}

interface IKeywordWithAbilityDefinitionProperties<TSource extends Card = Card> extends IKeywordPropertiesBase {
    ability: IAbilityPropsWithSystems<AbilityContext<TSource>>;
}

interface INumericKeywordProperties extends IKeywordPropertiesBase {
    amount: number;
}

interface IBodyguardKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Bodyguard;
}

interface IChallengerKeywordProperties extends INumericKeywordProperties {
    keyword: KeywordName.Challenger;
}

interface IEvasiveKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Evasive;
}

interface IRecklessKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Reckless;
}

interface IResistKeywordProperties extends INumericKeywordProperties {
    keyword: KeywordName.Resist;
}

interface IRushKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Rush;
}

interface IShiftKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Shift;
}

interface ISingerKeywordProperties extends INumericKeywordProperties {
    keyword: KeywordName.Singer;
}

interface ISupportKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Support;
}

interface IVanishKeywordProperties<TSource extends ICharacterCard = ICharacterCard> extends IKeywordWithAbilityDefinitionProperties<TSource> {
    keyword: KeywordName.Vanish;
    ability: Omit<ITriggeredAbilityBaseProps<TSource>, 'canBeTriggeredBy'>;
}

interface IWardKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Ward;
}

interface IAlertKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Alert;
}

interface ISingTogetherKeywordProperties extends INumericKeywordProperties {
    keyword: KeywordName.SingTogether;
}

interface IBoostKeywordProperties extends INumericKeywordProperties {
    keyword: KeywordName.Boost;
}

export type IKeywordProperties =
  | IAlertKeywordProperties
  | IBodyguardKeywordProperties
  | IChallengerKeywordProperties
  | IEvasiveKeywordProperties
  | IRecklessKeywordProperties
  | IResistKeywordProperties
  | IRushKeywordProperties
  | IShiftKeywordProperties
  | ISingerKeywordProperties
  | ISupportKeywordProperties
  | IVanishKeywordProperties
  | IWardKeywordProperties
  | ISingTogetherKeywordProperties
  | IBoostKeywordProperties;

export type Zone =
  | DeckZone
  | DiscardZone
  | HandZone
  | InkwellZone
  | CharacterZone
  | LocationZone
  | ItemZone
  | ShiftZone
  | UnderZone
  | OutsideTheGameZone;

export interface IStateListenerProperties<TState> {
    when: WhenType;
    update: (currentState: TState, event: any) => TState;
}


export type EffectArg =
  | number
  | string
  | RelativePlayer
  | Card
  | FormatMessage
  | { id: string; label: string; name: string; facedown: boolean; type: CardType }
  | EffectArg[];

/** List of keywords that don't have any additional parameters */
export type NonParameterKeywordName =
  | KeywordName.Alert
  | KeywordName.Bodyguard
  | KeywordName.Evasive
  | KeywordName.Reckless
  | KeywordName.Rush
  | KeywordName.Shift
  | KeywordName.Support
  | KeywordName.Ward;

export type KeywordNameOrProperties = IKeywordProperties | NonParameterKeywordName;

export type NumericKeywordName =
  | KeywordName.Challenger
  | KeywordName.Singer
  | KeywordName.Resist
  | KeywordName.SingTogether;