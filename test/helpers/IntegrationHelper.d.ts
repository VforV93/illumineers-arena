type PhaseName = import('../../server/game/core/Constants').PhaseName;
type CardType = import('../../server/utils/cardData/CardDataInterfaces').CardType;
type InkColor = import('../../server/utils/cardData/CardDataInterfaces').InkColor;
type Rarity = import('../../server/utils/cardData/CardDataInterfaces').Rarity;
type QueuedPlayerState = import('../../server/gamenode/QueueHandler').QueuedPlayerState;
type LorcanaGameFormat = import('../../server/utils/cardData/CardDataInterfaces').LorcanaGameFormat;
type MatchmakingType = import('../../server/LorcanaGameFormat').MatchmakingType;
type GamesToWinMode = import('../../server/LorcanaGameFormat').GamesToWinMode;
type DeckValidator = import('../../server/utils/deck/DeckValidator').DeckValidator;
type CardDataGetter = import('../../server/utils/cardData/CardDataGetter').CardDataGetter;
type Helpers = import('../../server/game/core/utils/Helpers');
type Card = import('../../server/game/core/card/Card');
type MockSocket = import('./Mocks').MockSocket;
type MockUser = import('./Mocks').MockUser;
type QueueHandler = import('../../server/gamenode/QueueHandler').QueueHandler;
type PlayerInteractionWrapper = import('./PlayerInteractionWrapper.js').PlayerInteractionWrapper;
type ISerializedGameState = import('../../server/game/Interfaces').ISerializedGameState;
type Game = import('../../server/game/core/Game').default;
type Player = import('../../server/game/core/Player').Player;

declare let integration: (definitions: ((contextRef: LorcanaTestContextRef) => void) | (() => void)) => void;

interface PlayerInfo {
    id: string;
    username: string;
}

interface ITestGetSnapshotSettings {
    type: SnapshotTypeValue;
    phaseOffset?: number;
    actionOffset?: number;
    snapshotId?: number;
    playerId?: string;
    phaseName?: string;
}

interface LorcanaSetupTestOptions extends ISerializedGameState {
    autoSingleTarget?: boolean;
    phaseTransitionHandler?: (phase: PhaseName) => void;
    testUndo?: boolean;
    [field: string]: any;
}

interface LorcanaSnapshotUtils {
    startOfTestSnapshot: { snapshotId: number } | null;
    getCurrentSnapshotId(): number | undefined;
    getCurrentSnapshottedAction(): any;
    rollbackToSnapshot(settings: ITestGetSnapshotSettings, requestingPlayerId?: string): any;
    quickRollback(playerId: string): void;
    countAvailableActionSnapshots(playerId: string): number;
    countAvailableManualSnapshots(playerId: string): number;
    hasAvailableQuickSnapshot(playerId: string): boolean;
    availableQuickSnapshotState(playerId: string): any;
    takeManualSnapshot(player: Player): number;
    quickRollbackRequiresConfirmation(playerId: string): boolean;
}

interface LorcanaTestContextRef {
    context: LorcanaTestContext;
    internalClasses: ClassesTestContext;
    game: Game;
    player1Object: Player;
    player2Object: Player;
    player1Name: string;
    player2Name: string;
    player1: PlayerInteractionWrapper;
    player2: PlayerInteractionWrapper;
    gameFlowWrapperOptions: {
        useActionTimer?: boolean;
        preselectedFirstPlayerId?: string | null;
    };
    snapshotId?: number;
    snapshot: LorcanaSnapshotUtils;
    setupTestAsync: (options?: LorcanaSetupTestOptions) => Promise;
    startGameAsync(): Promise;
    advancePhases(endphase: string, transitionHandler?: (phase: PhaseName) => void): void;
}

interface LorcanaTestContext {
    flow: GameFlowWrapper;
    game: Game;
    player1Object: Player;
    player2Object: Player;
    player1Name: string;
    player2Name: string;
    player1: PlayerInteractionWrapper;
    player2: PlayerInteractionWrapper;
    snapshotId?: number;

    ignoreUnresolvedActionPhasePrompts: boolean;
    requireResolvedRegroupPhasePrompts: boolean;

    startGameAsync(): Promise;

    setupCallCount: number;

    /** True when the suite runs undo-style tests ({@link ENABLE_UNDO_ALL_TESTS} or `integration(..., true)`). */
    isUndoTest?: boolean;

    // To account for any dynamically added cards or objects, we have a free-form accessor.
    [field: string]: any;
}

interface ClassesTestContext {
    CardType: typeof CardType;
    InkColor: typeof InkColor;
    Rarity: typeof Rarity;
    QueuedPlayerState: typeof QueuedPlayerState;

    LorcanaGameFormat: typeof LorcanaGameFormat;
    GamesToWinMode: typeof GamesToWinMode;
    MatchmakingType: typeof MatchmakingType;
    DeckValidator: typeof DeckValidator;
    Card: typeof Card;

    deckValidationFailureReason: DeckValidationFailureReason;
    deckValidator: DeckValidator;
    deckBuilder: any;
    cardDataGetter: CardDataGetter;
    gameStateBuilder: any;

    Helpers: Helpers;
    MockSocket: typeof MockSocket;
    user1: MockUser;
    user2: MockUser;
    user3: MockUser;
    user4: MockUser;
    socket1: MockSocket;
    socket2: MockSocket;
    socket3: MockSocket;
    socket4: MockSocket;
    mockDeck1: DeckBuilder | null;
    mockDeck2: DeckBuilder | null;
    mockDeck3: DeckBuilder | null;
    mockDeck4: DeckBuilder | null;
    queueHandler: QueueHandler;

    // To account for any dynamically added cards or objects, we have a free-form accessor.
    [field: string]: any;
}

declare namespace jasmine {
    export interface Matchers<T> {
        toHaveExactDisplayPromptCards<T extends PlayerInteractionWrapper>(this: Matchers<T>, expectedPromptState: ICardDisplaySelectionState): boolean;
        toHaveEnabledPromptButton<T extends PlayerInteractionWrapper>(this: Matchers<T>, expected: string): boolean;
        toHaveEnabledPromptButtons<T extends PlayerInteractionWrapper>(this: Matchers<T>, expecteds: string[]): boolean;
        toBeInBottomOfDeck(player: PlayerInteractionWrapper, numCards: number): boolean;
        toAllBeInBottomOfDeck(player: PlayerInteractionWrapper, numCards: number): boolean;
        toHavePrompt<T extends PlayerInteractionWrapper>(this: Matchers<T>, expected: any): boolean;
        toBeAbleToSelect<T extends PlayerInteractionWrapper>(this: Matchers<T>, card: any): boolean;
        toBeAbleToSelectAllOf<T extends PlayerInteractionWrapper>(this: Matchers<T>, cards: any[]): boolean;
        toBeAbleToSelectNoneOf<T extends PlayerInteractionWrapper>(this: Matchers<T>, cards: any[]): boolean;
        toBeAbleToSelectExactly<T extends PlayerInteractionWrapper>(this: Matchers<T>, cards: any[]): boolean;
        toBeActivePlayer<T extends PlayerInteractionWrapper>(this: Matchers<T>): boolean;
        toBeInZone(zone, player?: PlayerInteractionWrapper): boolean;
        toHaveExactPromptButtons<T extends PlayerInteractionWrapper>(this: Matchers<T>, buttons: any[]): boolean;
        toHaveExactDropdownListOptions<T extends PlayerInteractionWrapper>(this: Matchers<T>, expectedOptions: any[]): boolean;
    }
}

/**
 * Define a single spec. A spec should contain one or more expectations that test the state of the code.
 * A spec whose expectations all succeed will be passing and a spec with any failures will fail.
 * @param expectation Textual description of what this spec is checking
 * @param assertion Function that contains the code of your test. If not provided the test will be pending.
 * @param timeout Custom timeout for an async spec.
 */
declare function undoIt(expectation: string, assertion?: jasmine.ImplementationCallback, timeout?: number): void;

declare let undoIntegration: (definitions: ((contextRef: LorcanaTestContextRef) => void) | (() => void)) => void;

declare function rollback(contextRef: LorcanaTestContextRef, assertion: () => void | Promise<void>): void;

