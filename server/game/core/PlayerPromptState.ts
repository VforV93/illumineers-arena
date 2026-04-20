import type { Card } from './card/Card';
import type { IButton, IControls, IDiceRollState, IDisplayCard, IDistributeAmongTargetsPromptData, PromptType, SelectCardMode } from './gameSteps/PromptInterfaces';
import type { Player } from './Player';

export interface IPlayerPromptStateProperties {
    buttons?: IButton[];
    gameObject?: string;
    controls?: IControls[];
    menuTitle: string;
    hideMenuTitle?: boolean;
    promptUuid: string;
    playerIsNewlyActive?: boolean;
    promptTitle?: string;
    promptType?: PromptType;

    selectCardMode?: SelectCardMode;
    selectOrder?: boolean;
    distributeAmongTargets?: IDistributeAmongTargetsPromptData;
    dropdownListOptions?: string[];
    displayCards?: IDisplayCard[];
    perCardButtons?: IButton[];
    isOpponentEffect?: boolean;
    diceRollState?: IDiceRollState;

    // not included in the state passed to the FE
    attackTargetingHighlightAttacker?: Card;
}

export interface ICardSelectionState {
    selectable: boolean;
    selected?: boolean;
    unselectable?: boolean;
    order?: number;
}

export class PlayerPromptState {
    public selectCardMode? = null;
    public selectOrder = false;
    public distributeAmongTargets?: IDistributeAmongTargetsPromptData = null;
    public menuTitle = '';
    public hideMenuTitle = false;
    public promptTitle = '';
    public promptUuid = '';
    public promptType = '';
    public buttons = [];
    public gameObject = undefined;
    public controls = [];
    public dropdownListOptions: string[] = [];
    public displayCards: IDisplayCard[] = [];
    public perCardButtons: IButton[] = [];
    public isOpponentEffect = null;
    public playerIsNewlyActive = false;
    public diceRollState?: IDiceRollState = null;

    // not included in the state passed to the FE
    public attackTargetingHighlightAttacker?: Card = null;

    private _selectableCards: Card[] = [];
    private _selectedCards?: Card[] = [];

    public get selectableCards() {
        return this._selectableCards;
    }

    public get selectedCards() {
        return this._selectedCards;
    }

    public constructor(public player: Player) {}

    public setSelectedCards(cards: Card[]) {
        this._selectedCards = cards;
    }

    public clearSelectedCards() {
        this._selectedCards = [];
    }

    public setSelectableCards(cards: Card[]) {
        this._selectableCards = cards;
    }

    public clearSelectableCards() {
        this._selectableCards = [];
    }

    public setPrompt(prompt: IPlayerPromptStateProperties) {
        this.promptTitle = prompt.promptTitle;
        this.promptType = prompt.promptType;
        this.selectCardMode = prompt.selectCardMode;
        this.selectOrder = prompt.selectOrder ?? false;
        this.menuTitle = prompt.menuTitle ?? '';
        this.hideMenuTitle = prompt.hideMenuTitle ?? false;
        this.distributeAmongTargets = prompt.distributeAmongTargets;
        this.dropdownListOptions = prompt.dropdownListOptions ?? [];
        this.promptUuid = prompt.promptUuid;
        this.buttons = prompt.buttons ?? [];
        this.gameObject = prompt.gameObject ?? undefined;
        this.controls = prompt.controls ?? [];
        this.displayCards = prompt.displayCards ?? [];
        this.perCardButtons = prompt.perCardButtons ?? [];
        this.isOpponentEffect = prompt.isOpponentEffect;
        this.playerIsNewlyActive = prompt.playerIsNewlyActive;
        this.diceRollState = prompt.diceRollState;

        // not included in the state passed to the FE
        this.attackTargetingHighlightAttacker = prompt.attackTargetingHighlightAttacker;
    }

    public cancelPrompt() {
        this.selectCardMode = null;
        this.menuTitle = '';
        this.hideMenuTitle = false;
        this.buttons = [];
        this.gameObject = undefined;
        this.controls = [];
        this.clearSelectableCards();
        this.clearSelectedCards();
    }

    public getCardSelectionState(card: Card): ICardSelectionState {
        const selectable = this._selectableCards.includes(card);

        const index = this._selectedCards?.indexOf(card) ?? -1;
        const selected = index !== -1;

        if (!selectable) {
            return { selectable, selected: selected ? true : undefined };
        }

        const order = index !== -1 && this.selectOrder ? index + 1 : undefined;

        const result = {
            selectable,
            selected,
            unselectable: this.selectCardMode && !selectable,
            order
        };

        return result;
    }

    public getState() {
        return {
            selectCardMode: this.selectCardMode,
            selectOrder: this.selectOrder,
            distributeAmongTargets: this.distributeAmongTargets,
            dropdownListOptions: this.dropdownListOptions,
            menuTitle: this.menuTitle,
            hideMenuTitle: this.hideMenuTitle,
            promptTitle: this.promptTitle,
            buttons: this.buttons,
            gameObject: this.gameObject,
            controls: this.controls,
            promptUuid: this.promptUuid,
            promptType: this.promptType,
            displayCards: this.displayCards,
            perCardButtons: this.perCardButtons,
            isOpponentEffect: this.isOpponentEffect,
            playerIsNewlyActive: this.playerIsNewlyActive,
            diceRollState: this.diceRollState,
            // attackTargetingHighlightAttacker is explicitly not included, it's not for passing to the FE
        };
    }
}