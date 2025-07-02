// allow block comments without spaces so we can have compact jsdoc descriptions in this file
/* eslint @stylistic/lines-around-comment: off */


export enum ZoneName {
    Play = 'play',
    Deck = 'deck',
    Hand = 'hand',
    Inkwell = 'inkwell',
    Discard = 'discard',
    Bag = 'bag'
}

export enum DeckZoneDestination {
    DeckTop = 'deckTop',
    DeckBottom = 'deckBottom'
}

export enum PhaseName {
    Ready = 'ready',
    Set = 'set',
    Draw = 'draw'
}

export enum CardType {
    Character = 'character',
    Item = 'item',
    Action = 'action',
    Song = 'song',
}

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
    Legendary = 'legendary'
}

export enum KeywordName {
    Bodyguard = 'bodyguard',
    Challanger = 'challanger',
    Evasive = 'evasive',
    Reckless = 'reckless',
    Resist = 'resist',
    Rush = 'rush',
    Shift = 'shift',
    Singer = 'singer',
    Support = 'support',
    Vanish = 'vanish',
    Ward = 'ward'
}

export enum Subtype {
    Action = 'action',
    Alien = 'alien',
    Ally = 'ally',
    Broom = 'broom',
    Captain = 'captain',
    Deity = 'deity',
    Detective = 'detective',
    Dragon = 'dragon',
    Dreamborn = 'dreamborn',
    Fairy = 'fairy',
    Floodborn = 'floodborn',
    Hero = 'hero',
    Hyena = 'hyena',
    Illusion = 'illusion',
    Inventor = 'inventor',
    Item = 'item',
    King = 'king',
    Knight = 'knight',
    Location = 'location',
    Madrigal = 'madrigal',
    Mentor = 'mentor',
    Musketeer = 'musketeer',
    Pirate = 'pirate',
    Prince = 'prince',
    Princess = 'princess',
    Puppy = 'puppy',
    Queen = 'queen',
    Racer = 'racer',
    Robot = 'robot',
    Seven_Dwarfs = 'seven_dwarfs',
    Song = 'song',
    Sorcerer = 'sorcerer',
    Storyborn = 'storyborn',
    Tigger = 'tigger',
    Titian = 'titan',
    Villain = 'villain'
}

export enum StateWatcherName {
    AttacksThisPhase = 'attacksThisPhase',
    CardsDiscardedThisPhase = 'cardsDiscardedThisPhase',
    CardsDrawnThisPhase = 'cardsDrawnThisPhase',
    CardsEnteredPlayThisPhase = 'cardsEnteredPlayThisPhase',
    CardsLeftPlayThisPhase = 'cardsLeftPlayThisPhase',
    CardsPlayedThisPhase = 'cardsPlayedThisPhase',
    DamageDealtThisPhase = 'damageDealtThisPhase',
    LeadersDeployedThisPhase = 'leadersDeployedThisPhase',
    CharactersBanishedThisPhase = 'charactersBanishedThisPhase',
    CharactersHealedThisPhase = 'charactersHealedThisPhase',

    // TODO STATE WATCHERS: watcher types needed
    // - unit defeated: Iden, Emperor's Legion, Brutal Traditions, Spark of Hope, Bravado
    // - damaged base: Cassian leader, Forced Surrender
    // - card played: Luke leader, Vader leader, Lothal Insurgent, Vanguard Ace, Guardian of the Whills, Relentless, Omega
    // - entered play: Boba unit
    // - attacked base: Ephant Mon, Rule with Respect
    // - attacked with unit type: Medal Ceremony, Bo-Katan leader, Asajj Ventress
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

export enum AlertType {
    Notification = 'notification',
    Warning = 'warning',
    Danger = 'danger',
    ReadyStatus = 'readyStatus',
}