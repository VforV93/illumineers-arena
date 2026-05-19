// allow block comments without spaces so we can have compact jsdoc descriptions in this file
/* eslint @stylistic/lines-around-comment: off */


export enum ZoneName {
    Play = 'play',
    Character = 'character',
    Item = 'item',
    Location = 'location',
    Deck = 'deck',
    Hand = 'hand',
    Inkwell = 'inkwell',
    Discard = 'discard',
    OutsideTheGame = 'outsideTheGame',
    Shift = 'shift',
    Under = 'under',
}

export enum WildcardZoneName {
    Any = 'any',
    AnyPlay = 'anyPlay',

    /** Any zone that is a valid attack target - an Character or Location */
    AnyAttackable = 'anyAttackable',

    Bag = 'bag'  // I'm not sure how to implement this still
}

export type ZoneFilter = ZoneName | WildcardZoneName;

export type Play = ZoneName.Character | ZoneName.Location | ZoneName.Item;

export enum DeckZoneDestination {
    DeckTop = 'deckTop',
    DeckBottom = 'deckBottom'
}

export enum SnapshotType {
    Action = 'action',
    Manual = 'manual',
    Phase = 'phase',
    Quick = 'quick',

    /** @deprecated migrate to Manual; kept until Phase E for back-compat with Player.canUndo and the legacy GameStateManager */
    Player = 'player',
    /** @deprecated migrate to Phase; kept until Phase E */
    Turn = 'turn',
}

export enum ChatObjectType {
    Player = 'player',
    Card = 'card',
    Spectator = 'spectator',
}

/**
 * Helper type used when a passed ZoneName represents a move destination.
 * Used to account for moving to top or bottom of deck.
 */
export type MoveZoneDestination = Exclude<ZoneName, ZoneName.Deck> | DeckZoneDestination.DeckBottom | DeckZoneDestination.DeckTop;


export enum PlayType {
    PlayFromHand = 'playFromHand',
    PlayFromHandShift = 'playFromHandShift',
    PlayFromHandSing = 'playFromHandSing',
    PlayFromHandSingTogether = 'playFromHandSingTogether', // TODO: Should add a PlayFromDiscard?
    PlayFromOutOfPlay = 'playFromOutOfPlay',
    PlayFromOutOfPlayShift = 'playFromOutOfPlayShift',
    /** Matches both normal play from hand and shift (from hand or out-of-play). Used for free play-or-shift effects. */
    PlayFromHandOrShift = 'playFromHandOrShift',
}

export enum StatType {
    Willpower = 'willpower',
    Strength = 'strength',
    QuestValue = 'lore',
    MoveCost = 'moveCost',
    SingerValue = 'singerValue',
}

export enum DamageType {
    Challenge = 'challenge',
    Ability = 'ability',
}

export enum DamageCounterType {
    Add = 'add',
    Move = 'move',
}

export enum GainLoreType {
    Quest = 'quest',
    Location = 'location',
    Other = 'other',  // TODO: make this more specific?
}

export enum EffectName {
    AbilityPermissions = 'abilityPermissions',
    AbilityRestrictions = 'abilityRestrictions',
    AdditionalAction = 'additionalActions',
    AdditionalActionAfterWindowCompleted = 'additionalActionsAfterWindowCompleted',
    AdditionalPlayCost = 'additionalPlaycost',
    AdditionalTriggerCost = 'additionalTriggercost',
    AssignIndirectDamageDealtToOpponents = 'assignIndirectDamageDealtToOpponents',
    AssignIndirectDamageDealtByUnit = 'assignIndirectDamageDealtByUnit',
    Blank = 'blank',
    CanAttackGroundArenaFromSpaceArena = 'canAttackGroundArenaFromSpaceArena',
    CanAttackSpaceArenaFromGroundArena = 'canAttackSpaceArenaFromGroundArena',
    CanAttackMultipleUnitsSimultaneously = 'canAttackMultipleUnitsSimultaneously',
    CanBeTriggeredByOpponent = 'canBeTriggeredByOpponent',
    CanBePlayedWithPilotingIgnoringPilotLimit = 'canBePlayedWithPilotingIgnoringPilotLimit',
    CannotBeDefeatedByDamage = 'cannotBeDefeatedByDamage',  // ??? And what this used for?
    CanPlayFromDiscard = 'canPlayFromDiscard',
    CanPlayCharactersFromUnder = 'canPlayCharactersFromUnder',
    ChangeType = 'changeType',  // ??? is this constructed or limited?
    CostAdjuster = 'costAdjuster',
    DelayedEffect = 'delayedEffect',
    DoesNotReady = 'doesNotReady',
    DealsDamageBeforeDefender = 'dealsDamageBeforeDefender',
    EntersPlayReady = 'entersPlayReady',
    GainAbility = 'gainAbility',
    GainKeyword = 'gainKeyword',
    GainTrait = 'gainTrait',
    IncreaseLimitOnAbilities = 'increaseLimitOnAbilities',
    IsClonedUnit = 'isClonedUnit',
    IsLeader = 'isLeader',
    LoseKeyword = 'loseKeyword',
    LoseTrait = 'loseTrait',
    ModifyHp = 'modifyHp',
    ModifyIndirectDamage = 'modifyIndirectDamage',
    ModifyPilotLimit = 'modifyPilotLimit',
    ModifyStartingHandSize = 'modifyStartingHandSize',
    ModifyPower = 'modifyPower',
    ModifyStats = 'modifyStats', // ??? what are the stats? And what this used for?
    MultiplyNumericKeyword = 'multiplyNumericKeyword',
    MustAttack = 'mustAttack',
    MustQuest = 'mustQuest',
    MustBeChosen = 'mustBeChosen',
    NoMulligan = 'noMulligan',  // ??? what this is used for?
    PrintedAttributesOverride = 'printedAttributesOverride',
    SetPower = 'setPower',
    ShowTopCard = 'showTopCard',
    SuppressEffects = 'suppressEffects',  // ??? what this is used for?
    TokenUnitsEnterPlayReady = 'tokenUnitsEnterPlayReady',
    UnlessActionCost = 'unlessActionCost',  // ??? what this is used for?
    UpgradeHpModifier = 'upgradeHpModifier',
    UpgradePowerModifier = 'upgradePowerModifier',

    // "cannot" effects
    CannotApplyLastingEffects = 'cannotApplyLastingEffects',
    CannotAttackBase = 'cannotAttackBase', // TODO remove this?
    CannotAttackLocation = 'cannotAttackLocation',
    CannotAttack = 'cannotAttack',

    // Added for Lorcana, nothing above was removed!!!
    CanAttackReadyCharacters = 'canAttackReadyCharacters',
    EntersPlayExerted = 'entersPlayExerted',
    GainSubtype = 'gainSubtype',  // it was Trait
    LoseSubtype = 'loseSubtype',
    ModifyWillpower = 'modifyWillpoer',
    ModifyStrength = 'modifyStrength',
    SetStrength = 'setStrength',

    CanQuestWhileFresh = 'canQuestWhileFresh',
    CannotQuest = 'cannotQuest',
    CannotSing = 'cannotSing',
    AdditionalQuestCost = 'additionalQuestCost',

    StrengthFloor = 'strengthFloor',

    UseWillpowerForChallengeDamage = 'useWillpowerForChallengeDamage',

    /** Maximum number of characters this player can ready during the Regroup phase. The player chooses which characters ready. */
    MaxCharactersToReadyDuringRegroup = 'maxCharactersToReadyDuringRegroup',

    /** Overrides the amount of lore a player needs to win the game (default 20). */
    LoreToWin = 'loreToWin',
}

export enum Duration {
    Custom = 'custom',  // ??? what this is used for?
    Persistent = 'persistent',
    UntilEndOfAttack = 'untilEndOfAttack',
    UntilEndOfTurn = 'untilEndOfTurn',
    UntilStartOfNextTurn = 'untilStartOfNextTurn',
    WhileSourceInPlay = 'whileSourceInPlay',
    UntilEndOfPhase = 'UntilEndOfPhase',
    UntilEndOfRound = 'UntilEndOfRound'
}

export enum Stage {
    Cost = 'cost',
    Effect = 'effect',
    PreTarget = 'preTarget',
    Target = 'target',
    Trigger = 'trigger'
}

export enum RelativePlayer {
    Self = 'self',
    Opponent = 'opponent'
}

export enum WildcardRelativePlayer {
    Any = 'any'
}

export type RelativePlayerFilter = RelativePlayer | WildcardRelativePlayer;

export enum StandardTriggeredAbilityType {
    OnAttack = 'onAttack',
    WhenBanished = 'whenBanished',
    WhenPlayed = 'whenPlayed',
    WhenPlayedUsingShift = 'whenPlayedUsingShift'
}

export enum TargetMode {  // All necessary for us? FIXME
    AutoSingle = 'autoSingle',
    BetweenVariable = 'betweenVariable',
    DropdownList = 'dropdownList',
    Exactly = 'exactly',
    ExactlyVariable = 'exactlyVariable',
    MaxStat = 'maxStat',
    MultiplePlayers = 'multiplePlayers',
    Player = 'player',
    Select = 'select',
    Single = 'single',
    Unlimited = 'unlimited',
    UpTo = 'upTo',
    UpToVariable = 'upToVariable',
    ConditionalUnlimited = 'conditionalUnlimited'
}


export enum PhaseName {
    Setup = 'setup',
    Action = 'action',
    Ready = 'ready',
    Draw = 'draw',
    Set = 'set',
    // Draw = 'draw',
    // Main = 'main'
}

export enum CardType {
    Character = 'character',
    Item = 'item',
    Location = 'location',
    Action = 'action',
    Song = 'song',
}

export enum WildcardCardType {
    Any = 'any',
    ActionNoSong = 'actionNoSong',  // Maybe can be removed and Action means, action no song by default.
    NonCharacter = 'nonCharacter',
    /** Any card type that can be played from hand */
    Playable = 'playable',  // All the card types can be played, maybe remove this?
}

export type CardTypeFilter = CardType | WildcardCardType;

export enum InkColor {
    Amber = 'amber',
    Amethyst = 'amethyst',
    Emerald = 'emerald',
    Ruby = 'ruby',
    Sapphire = 'sapphire',
    Steel = 'steel',
}

export enum Rarity {
    Common = 'common',
    Uncommon = 'uncommon',
    Rare = 'rare',
    SuperRare = 'super_rare',
    Legendary = 'legendary',
    Enchanted = 'enchanted',
    D100 = 'd100',
    D23 = 'd23',
    Epic = 'epic',
    Iconic = 'iconic',
    Special = 'special',
    SpecialChallenge = 'special_challenge',
    SpecialChallengeEnchanted = 'special_challenge_enchanted',
}

/** Finish / frame treatment for a print variant (card art pipeline). */
export enum VariantCardEffect {
    Calendarwave = 'calendarwave',
    Freeform1 = 'freeform1',
    Freeform2 = 'freeform2',
    Glitter = 'glitter',
    Lava = 'lava',
    Lore = 'lore',
    Magma = 'magma',
    Rainbowpillars = 'rainbowpillars',
    Satin = 'satin',
    Seawave = 'seawave',
    Silver = 'silver',
    Tempest = 'tempest',
    Verticalwave = 'verticalwave',
}

export enum KeywordName {
    // Character keywords
    Bodyguard = 'bodyguard',
    Challenger = 'challenger',
    Evasive = 'evasive',
    Reckless = 'reckless',
    Resist = 'resist',
    Rush = 'rush',
    Shift = 'shift',
    Singer = 'singer',
    Support = 'support',
    Vanish = 'vanish',
    Ward = 'ward',
    Alert = 'alert',
    Boost = 'boost',

    // Song keywords
    SingTogether = 'sing together',
}

export enum KeywordShiftType {
    Default = 'default',
    Puppy = 'puppy',
    Universal = 'universal',
    Discard = 'discard',
}

export enum Subtype {
    Alien = 'alien',
    Ally = 'ally',
    Broom = 'broom',
    Captain = 'captain',
    Colossus = 'colossus',
    Deity = 'deity',
    Detective = 'detective',
    Dragon = 'dragon',
    Dreamborn = 'dreamborn',
    Fairy = 'fairy',
    Floodborn = 'floodborn',
    Gargoyle = 'gargoyle',
    Hero = 'hero',
    Hunny = 'hunny',
    Hyena = 'hyena',
    Illusion = 'illusion',
    Inventor = 'inventor',
    Item = 'item',
    King = 'king',
    Knight = 'knight',
    Location = 'location',
    Madrigal = 'madrigal',
    Mentor = 'mentor',
    Monster = 'monster',
    Musketeer = 'musketeer',
    Pirate = 'pirate',
    Prince = 'prince',
    Princess = 'princess',
    Puppy = 'puppy',
    Queen = 'queen',
    Racer = 'racer',
    Robot = 'robot',
    Seven_Dwarfs = 'seven_dwarfs',
    Sorcerer = 'sorcerer',
    Storyborn = 'storyborn',
    Tigger = 'tigger',
    Titian = 'titan',
    Villain = 'villain',
    Whisper = 'whisper',
    Ghost = 'ghost',
    Super = 'super',
    Giant = 'giant',
    Dinosaur = 'dinosaur',
    Toy = 'toy',

    Song = 'song'  // Song cards are type `Action`, subtype `Song`
}

export enum WildcardSubtype {
    Any = 'any',
}

export type SubtypeFilter = Subtype | WildcardSubtype;

// TODO: start removing these if they aren't used
export enum EventName {
    OnAbilityResolved = 'onAbilityResolved',
    OnAbilityResolverInitiated = 'onAbilityResolverInitiated',
    OnActionTaken = 'onActionTaken',
    OnAttackCompleted = 'onAttackCompleted',
    OnAttackDamageResolved = 'onAttackDamageResolved',
    OnAttackDeclared = 'onAttackDeclared',
    // OnShiftCompleted = 'onShiftCompleted',  Not used
    OnShiftDeclared = 'onShiftDeclared',
    OnBeginRound = 'onBeginRound',
    OnBountyCollected = 'onBountyCollected',
    OnCardAbilityInitiated = 'onCardAbilityInitiated',
    OnBoostAbilityInitiated = 'onBoostAbilityInitiated',
    OnCardAbilityTriggered = 'onCardAbilityTriggered',
    OnCardCaptured = 'onCardCaptured',
    OnCardExerted = 'onCardExerted',
    OnCardLeavesPlay = 'onCardLeavesPlay',
    OnCardMoved = 'onCardMoved',
    OnCardPlayed = 'onCardPlayed',
    OnCardTarget = 'onCardTarget',
    OnCardReadied = 'onCardReadied',
    OnCardDried = 'onCardDried',
    OnCardInked = 'onCardInked',
    OnCardReturnedToHand = 'onCardReturnedToHand',
    OnCardRevealed = 'onCardRevealed',
    OnCardDiscarded = 'onCardDiscarded',
    OnCardsDiscardedFromHand = 'onCardsDiscardedFromHand',
    OnCardsDrawn = 'onCardsDrawn',
    OnClaimInitiative = 'onClaimInitiative',
    OnDamageDealt = 'onDamageDealt',
    OnDamageHealed = 'onDamageHealed',
    OnPutDamageCounter = 'onPutDamageCounter',
    OnDeckSearch = 'onDeckSearch',
    OnDeckShuffled = 'onDeckShuffled',
    OnDiscardFromDeck = 'onDiscardFromDeck',
    OnEffectApplied = 'onEffectApplied',
    OnEntireHandDiscarded = 'onEntireHandDiscarded',
    OnExhaustResources = 'onExhaustResources',  // should be removed
    OnIncreaseNumInkableCards = 'onIncreaseNumInkableCards',
    OnIndirectDamageDealtToPlayer = 'onIndirectDamageDealtToPlayer', // Moved damage?
    OnInitiateAbilityEffects = 'onInitiateAbilityEffects',
    OnLookAtCard = 'onLookAtCard',
    OnLookMoveDeckCardsTopOrBottom = 'onLookMoveDeckCardsTopOrBottom',
    OnPassActionPhasePriority = 'onPassActionPhasePriority',
    OnPhaseCreated = 'onPhaseCreated',
    OnPhaseEnded = 'onPhaseEnded',
    OnPhaseEndedCleanup = 'onPhaseEndedCleanup',
    OnPhaseStarted = 'onPhaseStarted',
    OnReadyResources = 'onReadyResources',
    OnRescue = 'onRescue',
    OnRegroupPhaseReadyCards = 'onRegroupPhaseReadyCards',
    OnSetPhaseDryCards = 'onSetPhaseDryCards',
    OnRoundEnded = 'onRoundEnded',
    OnRoundEndedCleanup = 'onRoundEndedCleanup',
    OnStatusTokenDiscarded = 'onStatusTokenDiscarded',
    OnStatusTokenGained = 'onStatusTokenGained',
    OnStatusTokenMoved = 'onStatusTokenMoved',
    OnTakeControl = 'onTakeControl',
    OnTokensCreated = 'OnTokensCreated',
    OnUpgradeAttached = 'onUpgradeAttached',
    OnUpgradeUnattached = 'onUpgradeUnattached',
    OnUseWhenDefeated = 'onUseWhenDefeated',
    OnUseWhenPlayed = 'onUseWhenPlayed',
    OnCardBanished = 'onCardBanished',
    OnExertInk = 'onExertInk',
    OnBeginTurn = 'onBeginTurn',
    OnTurnEnded = 'onTurnEnded',
    OnTurnEndedCleanup = 'onTurnEndedCleanup',
    OnTurnStarted = 'onTurnStarted',
    OnReadyInks = 'onReadyInks',
    OnSetPhase = 'onSetPhase',
    OnUnitEntersPlay = 'onUnitEntersPlay',
    OnCharacterEntersPlay = 'onCharacterEntersPlay',
    OnCharacterEntersLocation = 'onCharacterEntersLocation',
    OnItemEntersPlay = 'onItemEntersPlay',
    OnLocationEntersPlay = 'onLocationEntersPlay',
    OnUseWhenBanished = 'onUseWhenBanished',

    OnQuest = 'onQuest',
    OnSupportChosen = 'onSupportChosen',
    OnInk = 'onInk',
    OnPutCardUnder = 'onPutCardUnder',
    OnGainLore = 'onGainLore',
    OnCharacterMovesToLocation = 'onCharacterMovesToLocation',
}

/**
 * Meta-events are infrastructure events that exist to facilitate game events.
 * Abilities cannot trigger on them because they don't exist in the Lorcana rules, they're just
 * to help us execute the game rules correctly.
 */
export enum MetaEventName {
    AttackSteps = 'attackSteps',
    ShiftSteps = 'shiftSteps',
    Conditional = 'conditional',
    ChooseModalEffects = 'ChooseModalEffects',
    MoveDamage = 'moveDamage',
    DistributeHealing = 'distributeHealing',
    DistributeInk = 'distributeInk',
    ExecuteHandler = 'executeHandler',
    InitiateAttack = 'initiateAttack',
    GameLost = 'gameLost',
    NoAction = 'noAction',
    Optional = 'optional',
    PayCardPrintedCost = 'payCardPrintedCost',
    PlayCard = 'playCard',
    RandomSelection = 'randomSelection',
    ReplacementEffect = 'replacementEffect',
    SelectCard = 'selectCard',
    SelectPlayer = 'selectPlayer',
    Sequential = 'sequential',
    Simultaneous = 'simultaneous',
}

// TODO: these could stand to be reorganized and cleaned up a bit
// TODO: fix restrictions on players not being recognized by PlayerTargetResolver
export enum AbilityRestriction {

    /** Restricts a card from being declared as an attacker */
    Attack = 'attack',

    /** Restricts a card from being declared as an attack target */
    BeAttacked = 'beAttacked',

    /** Restricts a player's ability to play characters */
    PlayCharacter = 'playCharacter',

    /** Restricts a player's ability to play locations */
    PlayLocation = 'PlayLocation',

    /** Restricts a player's ability to play items */
    PlayItem = 'playItem',

    /** Restricts a player's ability to play actions */
    PlayAction = 'playAction',

    /** Restricts a player's ability to play songs */
    PlaySong = 'playSong',

    /** Restricts a player's ability to put a certain card or type of card into play */
    PutIntoPlay = 'putIntoPlay',
    PutIntoPlayShift = 'putIntoPlayShift',

    /** Restricts a card from being played. Typically used for Action cards, see {@link AbilityRestriction.PutIntoPlay} for other card types */
    Play = 'play',

    /** Restricts a card or card type from being able to enter play. Typically used for non-events. See {@link AbilityRestriction.Play} for action cards */
    EnterPlay = 'enterPlay',

    /** Restricts a game object from being targetable by abilities */
    AbilityTarget = 'abilityTarget',

    BeHealed = 'beHealed',
    Exert = 'exert',
    InitiateKeywords = 'initiateKeywords',
    Ready = 'ready',
    Dry = 'dry',
    Quest = 'quest',
    Ink = 'ink',
    Sing = 'sing',
    GainLore = 'gainLore',
    DoesNotReadyDuringReadyPhase = 'doesNotReadyDuringReadyPhase',
    DoesNotReadyDuringRegroup = 'doesNotReadyDuringRegroup',
    ReceiveDamage = 'receiveDamage',
    MouveDamage = 'mouveDamage',
    TriggerAbilities = 'triggerAbilities',
    BeBanished = 'beBanished',
    ReturnToHand = 'returnToHand',
    MoveToLocation = 'MoveToLocation',

    /** Restricts a player's inked cards from being readied when entering the inkwell (they enter exerted instead). */
    InkEntersExerted = 'inkEntersExerted',

    /** Restricts a player from drawing during their Draw step. */
    SkipDrawStep = 'skipDrawStep',

    /** Restricts a player from losing lore. */
    LoseLore = 'loseLore',
}

export enum AbilityPermission {
    CanInkFromDiscard = 'canInkFromDiscard',

    /** Suppresses the "Stone by Day" constant ability on Gargoyle characters (granted by Angela - Night Warrior). */
    IgnoreStoneByDay = 'ignoreStoneByDay',
}

export enum DamageModificationType {
    PreventAll = 'all',
    Increase = 'increase',
    Reduce = 'reduce',
    Replace = 'replace'
}

/**
 * Defines which damage sources a damage modification ability can prevent.
 * - Dealt: damage from DamageSystem (onDamageDealt) - e.g. attacks, abilities that "deal" damage
 * - Put: damage from DamageCounterSystem (onPutDamageCounter) - e.g. "put X damage counters"
 * - Both: prevent damage from either source (default)
 */
export enum DamagePreventionScope {
    Dealt = 'dealt',
    Put = 'put',
    Both = 'both'
}

// Action became Exert
// Song added
export enum AbilityType {
    Effect = 'effect',  // It was Action in SWU, it can have exert as cost in Lorcana.
    Constant = 'constant',
    DamageModification = 'damageModification',
    DelayedEffect = 'delayedEffect',
    Event = 'event',  // TODO: rename to Action
    Song = 'song',  // not sure if this is needed
    ReplacementEffect = 'replacementEffect',
    Triggered = 'triggered',
    MoveToLocation = 'moveToLocation',
}

export enum StateWatcherName {  // TODO: remap Phase to Turn
    AttacksThisPhase = 'attacksThisPhase',
    CardsDiscardedThisPhase = 'cardsDiscardedThisPhase',
    CardsDrawnThisTurn = 'cardsDrawnThisTurn',
    CardsEnteredPlayThisPhase = 'cardsEnteredPlayThisPhase',
    CardsLeftDiscardThisTurn = 'cardsLeftDiscardThisTurn',
    CardsLeftPlayThisPhase = 'cardsLeftPlayThisPhase',
    CardsPlayedThisPhase = 'cardsPlayedThisPhase',
    CardsPutUnderThisPhase = 'cardsPutUnderThisPhase',
    DamageThisPhase = 'damageThisPhase',
    LeadersDeployedThisPhase = 'leadersDeployedThisPhase',
    CharactersBanishedThisPhase = 'charactersBanishedThisPhase',
    CharactersHealedThisPhase = 'charactersHealedThisPhase',
    CardsInkedThisTurn = 'cardsInkedThisTurn',
    CardsPutIntoDiscardThisTurn = 'cardsPutIntoDiscardThisTurn',

    // TODO STATE WATCHERS: watcher types needed
    // - unit defeated: Iden, Emperor's Legion, Brutal Traditions, Spark of Hope, Bravado
    // - damaged base: Cassian leader, Forced Surrender
    // - card played: Luke leader, Vader leader, Lothal Insurgent, Vanguard Ace, Guardian of the Whills, Relentless, Omega
    // - entered play: Boba unit
    // - attacked base: Ephant Mon, Rule with Respect
    // - attacked with unit type: Medal Ceremony, Bo-Katan leader, Asajj Ventress
}

export enum GameErrorSeverity {
    Normal = 'normal',

    /**
     * Indicates that we should inform the player that something has gone wrong and send a discord update, but do not throw and interrupt
     * game flow.
     *
     * Used for cases when something unexpected happens but we can potentially recover without losing game state.
     */
    SevereGameMessageOnly = 'severeGameMessageOnly',

    /**
     * Indicates that we should inform the player that something has gone wrong and send a discord update, then throw to interrupt game flow.
     *
     * Used for cases when something unexpected happens and we cannot recover.
     */
    SevereHaltGame = 'severeHaltGame',
}

export enum GameEndReason {
    Concede = 'concede',
    DeckOut = 'deckOut',
    GameRules = 'gameRules',
    PlayerLeft = 'playerLeft',
    ClaimVictory = 'claimVictory',
    TimerAutoForfeit = 'timerAutoForfeit',
}

/** For "canAffect" and target eligibility checks, indicates whether game state must be changed by the effect in order for the check to pass */
export enum GameStateChangeRequired {
    /** Game state change is not required */
    None = 'none',

    /**
     * Game state change is required but the effect is not required to fully resolve.
     */
    MustFullyOrPartiallyResolve = 'mustFullyOrPartiallyResolve',

    /**
     * Game state change is required and the effect is required to fully resolve.
     */
    MustFullyResolve = 'mustFullyResolve',
}

export enum SubStepCheck {
    None = 'none',
    /** ifYouDoNot is a special case which needs to ignore SubStep checks, but then and ifYouDo will do this check. */
    ThenIfYouDo = 'thenIfYouDo',
    All = 'all'
}

export enum CardActionType {
    Quest = 'quest',
    Challenge = 'challenge',
    MoveToLocation = 'moveToLocation',
    Play = 'play',
    PlayWithSing = 'playWithSing',
    PlayWithShift = 'playWithShift',
    PlayWithSingTogether = 'playWithSingTogether',
    Ink = 'ink',
    Other = 'other',
    ActivatedAbility = 'activatedAbility',
}

export enum AlertType {
    Notification = 'notification',
    Warning = 'warning',
    Danger = 'danger',
    ReadyStatus = 'readyStatus',
}