import type { Card } from '../../card/Card';
import type Game from '../../Game';
import type { Player } from '../../Player';
import type { IPlayerPromptStateProperties } from '../../PlayerPromptState';
import { SinglePlayerPrompt } from './SinglePlayerPrompt';
import { DeckZoneDestination } from '../../Constants';
import {
    DisplayCardSelectionState,
    type IDisplayCard,
    PromptType,
    SelectCardMode,
} from '../PromptInterfaces';

export class SequentialMulliganPrompt extends SinglePlayerPrompt {
    protected selectedCards: Card[] = [];
    protected isDone = false;
    protected firstPlayerMulliganCount: number;
    protected isFirstPlayer: boolean;

    private maxCardsToMulligan = 7;

    public constructor(
        game: Game,
        player: Player,
        firstPlayerMulliganCount: number,
    ) {
        super(game, player);
        this.firstPlayerMulliganCount = firstPlayerMulliganCount;
        this.isFirstPlayer = firstPlayerMulliganCount === -1;
    }

    protected override getTimerDurationSeconds(): number {
        return 45;
    }

    public override completionCondition(_player: Player) {
        return this.isDone;
    }

    public override continue() {
        if (!this.isComplete()) {
            this.highlightSelectableCards();
        } else {
            this.complete();
        }

        return super.continue();
    }

    /** No cards in hand are selectable on the board; all are shown in the displayCards popup. */
    protected override highlightSelectableCards() {
        this.player.setSelectableCards([]);
    }

    /** Returns all hand cards as displayCards; user selects which to mulligan in the popup. */
    private getDisplayCards(): IDisplayCard[] {
        return this.player.hand.map((card) => ({
            cardUuid: card.uuid,
            setId: card.setId,
            internalName: card.internalName,
            selectionState: this.selectedCards.includes(card)
                ? DisplayCardSelectionState.Selected
                : DisplayCardSelectionState.Selectable,
            ...(card.variant ? { variant: card.variant } : {}),
        }));
    }

    public override activePromptInternal(): IPlayerPromptStateProperties {
        const menuTitle = this.isFirstPlayer
            ? 'Select up to 7 cards to mulligan'
            : `Select up to 7 cards to mulligan (opponent mulliganed ${this.firstPlayerMulliganCount} cards)`;

        return {
            promptType: PromptType.DisplayCards,
            selectCardMode: SelectCardMode.Multiple,
            menuTitle,
            buttons: [{ text: 'Done', arg: 'done' }],
            promptTitle: 'Mulligan Step',
            promptUuid: this.uuid,
            displayCards: this.getDisplayCards(),
        };
    }

    public override waitingPrompt() {
        return {
            menuTitle: 'Waiting for opponent to choose cards to mulligan'
        };
    }

    public override menuCommand(player: Player, arg: string, _uuid: string): boolean {
        if (arg === 'done') {
            if (this.completionCondition(player)) {
                return false;
            }
            if (this.selectedCards.length > this.maxCardsToMulligan) {
                return false;
            }
            this.isDone = true;
            return true;
        }

        const card = this.player.hand.find((c) => c.uuid === arg);
        if (!card || !this.player.handZone.hasCard(card)) {
            return false;
        }

        if (this.selectedCards.includes(card)) {
            this.selectedCards = this.selectedCards.filter((c) => c !== card);
        } else {
            if (this.selectedCards.length >= this.maxCardsToMulligan) {
                return false;
            }
            this.selectedCards.push(card);
        }

        return false;
    }

    protected mulliganSelectedCards() {
        if (this.selectedCards.length > 0) {
            for (const card of this.selectedCards) {
                card.moveTo(DeckZoneDestination.DeckBottom);
            }
            this.player.drawCardsToHand(this.selectedCards.length);
            this.player.shuffleDeck();
            this.game.addMessage('{0} has mulligan {1} {2}', this.player, this.selectedCards.length, this.selectedCards.length === 1 ? 'card' : 'cards');
        } else {
            this.game.addMessage('{0} has not mulliganed any cards', this.player);
        }
    }

    public override complete() {
        this.mulliganSelectedCards();
        return super.complete();
    }

    public getMulliganCount(): number {
        return this.selectedCards.length;
    }
}