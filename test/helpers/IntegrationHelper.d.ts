type PhaseName = import('../../server/game/core/Constants').PhaseName;
type CardType = import('../../server/utils/cardData/CardDataInterfaces').CardType;
type InkColor = import('../../server/utils/cardData/CardDataInterfaces').InkColor;
type Rarity = import('../../server/utils/cardData/CardDataInterfaces').Rarity;
type LorcanaGameFormat = import('../../server/utils/cardData/CardDataInterfaces').LorcanaGameFormat;
type DeckValidator = import('../../server/utils/deck/DeckValidator').DeckValidator;
type Helpers = import('../../server/game/core/utils/Helpers');
type Card = import('../../server/game/core/card/Card');

declare let integration: (definitions: ((contextRef: LorcanaTestContextRef) => void) | (() => void)) => void;

interface PlayerInfo {
    id: string;
    username: string;
}

interface LorcanaSetupTestOptions {
    autoSingleTarget?: boolean;

    [field: string]: any;
}

interface LorcanaTestContextRef {
    context: LorcanaTestContext;
    snapshotId?: number;
    setupTestAsync: (options?: LorcanaSetupTestOptions) => Promise;
}

interface LorcanaTestContext {
    CardType: typeof CardType;
    InkColor: typeof InkColor;
    Rarity: typeof Rarity;
    LorcanaGameFormat: typeof LorcanaGameFormat;
    DeckValidator: typeof DeckValidator;

    deckValidationFailureReason: DeckValidationFailureReason;
    deckValidator: DeckValidator;
    snapshotId?: number;

    Helpers: Helpers;
    Card: Card;

    // To account for any dynamically added cards or objects, we have a free-form accessor.
    [field: string]: any;
}


declare namespace jasmine {

}

/**
 * Define a single spec. A spec should contain one or more expectations that test the state of the code.
 * A spec whose expectations all succeed will be passing and a spec with any failures will fail.
 * @param expectation Textual description of what this spec is checking
 * @param assertion Function that contains the code of your test. If not provided the test will be pending.
 * @param timeout Custom timeout for an async spec.
 */
declare function undoIt(expectation: string, assertion?: jasmine.ImplementationCallback, timeout?: number): void;