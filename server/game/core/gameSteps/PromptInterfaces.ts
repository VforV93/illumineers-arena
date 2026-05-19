import type { ISetId } from '../../Interfaces';
import type { CardType } from '../Constants';
import type { AbilityContext } from '../ability/AbilityContext';
import type { Card, ICardVariant } from '../card/Card';
import type { BaseCardSelector } from '../cardSelector/BaseCardSelector';
import type { GameSystem } from '../gameSystem/GameSystem';
import type { OngoingEffectSourceBase } from '../ongoingEffect/OngoingEffectSource';
import type { Player } from '../Player';

export enum DisplayCardSelectionState {
    Selectable = 'selectable',
    Selected = 'selected',
    Unselectable = 'unselectable',
    Invalid = 'invalid',
    ViewOnly = 'viewOnly'
}

export enum PromptType {  // TODO: clean this up
    Initiative = 'initiative',
    Ink = 'ink',
    Bag = 'bag',
    ChooseModal = 'chooseModal',
    ActionWindow = 'actionWindow',
    DisplayCards = 'displayCards',
    DistributeAmongTargets = 'distributeAmongTargets',
    TriggerWindow = 'triggerWindow',
    OrderCards = 'orderCards',
    RollDice = 'rollDice',
}

export interface IDiceRollState {
    myRoll: number | null;
    opponentRoll: number | null;
    isTie: boolean;
    hasRolled: boolean;
}

export interface IButton {
    text: string;
    arg: string;
    command?: string;
    disabled?: boolean;
}

export interface IControls {
    type: string;
    source: any;
    targets: { hidden?: boolean; id: string; name: string; uuid: string }[];
}

export interface IDisplayCard {
    cardUuid: string;
    setId: ISetId;
    internalName: string;
    type: CardType;
    selectionState: DisplayCardSelectionState;
    displayText?: string;
    selectionOrder?: number;
    variant?: ICardVariant;
}

export enum StatefulPromptType {
    MoveDamage = 'moveDamage',
    DistributeHealing = 'distributeHealing',  // Change this to remove Damage?
    DistributeInk = 'distributeInk',
}

export enum SelectCardMode {
    Single = 'single',
    Multiple = 'multiple',
}

export type DistributePromptType = StatefulPromptType.MoveDamage | StatefulPromptType.DistributeHealing | StatefulPromptType.DistributeInk;

export type IStatefulPromptResults = IDistributeAmongTargetsPromptResults;

export interface IPromptPropertiesBase {
    activePromptTitle?: string;
    waitingPromptTitle?: string;
    promptTitle?: string;
}

export interface IDistributeAmongTargetsPromptProperties extends IPromptPropertiesBase {
    type: DistributePromptType;
    amount: number;
    source: Card;
    canChooseNoTargets: boolean;
    canDistributeLess: boolean;
    maxTargets?: number;
    maxPerTarget?: number;
    legalTargets: Card[];

    /** Optional named destination — replaces the generic "N target(s)" suffix in the prompt title. */
    destinationName?: string;
    resultsHandler: (results: IDistributeAmongTargetsPromptMapResults) => void;
}

export interface IDistributeAmongTargetsPromptMapResults {
    type: DistributePromptType;
    valueDistribution: Map<Card, number>;
}

export interface IDistributeAmongTargetsPromptResults {
    type: DistributePromptType;
    valueDistribution: {
        uuid: string;
        amount: number;
    }[];
}

export interface IDistributeAmongTargetsPromptData {
    type: DistributePromptType;
    amount: number;
    canDistributeLess: boolean;
    canChooseNoTargets: boolean;
    maxTargets?: number;
    maxPerTarget?: number;
}

export interface ISelectCardPromptProperties extends IPromptPropertiesBase {
    source: string | OngoingEffectSourceBase;
    isOpponentEffect: boolean;

    availableCards?: Card[];
    buttons?: IButton[];
    cardCondition?: (card: Card, context?: AbilityContext) => boolean;
    context?: AbilityContext;
    hideIfNoLegalTargets?: boolean;
    immediateEffect?: GameSystem;
    mustSelect?: Card[];
    onCancel?: (player: Player) => void;
    onMenuCommand?: (arg: string) => boolean;
    onSelect?: (card: Card | Card[]) => boolean;
    selectCardMode: SelectCardMode;
    selectOrder?: boolean;
    selector: BaseCardSelector<AbilityContext>;
    attackTargetingHighlightAttacker?: Card;
}

export interface IDisplayCardPromptPropertiesBase extends IPromptPropertiesBase {
    displayCards: Card[];
    source: string | OngoingEffectSourceBase;
}

export interface IDisplayCardsBasicPromptProperties extends IDisplayCardPromptPropertiesBase {
    displayTextByCardUuid?: Map<string, string>;
}

export interface IDisplayCardsWithButtonsPromptProperties extends IDisplayCardPromptPropertiesBase {
    onCardButton: (card: Card, arg: string) => void;
    perCardButtons: IButton[];
    onComplete?: () => void;
}

export interface ISelectableCard {
    card: Card;
    selectionState: DisplayCardSelectionState;
}

export interface IDisplayCardsSelectProperties extends IDisplayCardPromptPropertiesBase {
    selectedCardsHandler: (cards: Card[]) => void;
    validCardCondition?: (card: Card) => boolean;
    canChooseFewer?: boolean;
    maxCards?: number;
    multiSelectCondition?: (card: Card, currentlySelectedCards: Card[]) => boolean;
    noSelectedCardsButtonText?: string;
    selectedCardsButtonText?: string;
    showSelectionOrder?: boolean;
}

export interface IDisplayCardsOrderProperties<TContext extends AbilityContext = AbilityContext> extends Omit<IDisplayCardPromptPropertiesBase, 'displayCards'> {

    /**
     * Card list to show and reorder. Omit when using {@link orderCount} (or supply both; `orderCount` wins at resolution).
     */
    displayCards?: Card[];

    /**
     * Use the top N cards of the targeted player's deck (`target[0].drawDeck`, defaulting to `context.player`) as `displayCards`.
     */
    orderCount?: number | ((context: TContext) => number);

    /**
     * Called when the player confirms order (runs before `orderedCardsImmediateEffect` if both are set).
     */
    orderedCardsHandler?: (cards: Card[]) => void;

    /**
     * Same idea as `remainingCardsImmediateEffect` on deck search when `orderRemainingCards` is used:
     * resolved in an event window with `target` set to the ordered cards once the player confirms.
     */
    orderedCardsImmediateEffect?: GameSystem<TContext>;

    /**
     * When true, pass cards to `orderedCardsImmediateEffect` in reverse array order.
     * Use with `moveToTopOfDeck`: `MoveCardSystem` moves targets in order so the last target ends up on top;
     * reversing keeps index `0` of the player's order as the top card of the deck.
     */
    reverseOrderedCardsImmediateEffectTargets?: boolean;
}