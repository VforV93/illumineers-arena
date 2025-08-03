import type { Card } from '../../card/Card';
import type Game from '../../Game';
import type { Player } from '../../Player';
import type { IPlayerPromptStateProperties } from '../../PlayerPromptState';
import * as Contract from '../../utils/Contract';
import { SinglePlayerPrompt } from './SinglePlayerPrompt';
import { PromptType, SelectCardMode } from '../PromptInterfaces';
import { DeckZoneDestination } from '../../Constants';

export class SequentialMulliganPrompt extends SinglePlayerPrompt {
    protected selectedCards: Card[] = [];
    protected selectableCards: Card[] = [];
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
        this.selectableCards = player.hand;
    }

    public override completionCondition(player: Player) {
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

    protected override highlightSelectableCards() {
        if (!this.selectableCards && !this.completionCondition(this.player)) {
            this.selectableCards = this.player.hand;
        } else if (this.completionCondition(this.player)) {
            this.selectableCards = [];
        }
        this.player.setSelectableCards(this.selectableCards);
    }

    public override activePromptInternal(): IPlayerPromptStateProperties {
        const menuTitle = this.isFirstPlayer
            ? 'Select up to 7 cards to mulligan'
            : `Select up to 7 cards to mulligan (opponent mulliganed ${this.firstPlayerMulliganCount} cards)`;

        return {
            selectCardMode: SelectCardMode.Single,
            menuTitle: menuTitle,
            buttons: [{ text: 'Done', arg: 'done' }],
            promptTitle: 'Mulligan Step',
            promptUuid: this.uuid,
            promptType: PromptType.Ink
        };
    }

    public override onCardClicked(player: Player, card: Card) {
        Contract.assertNotNullLike(player);
        Contract.assertNotNullLike(card);

        if (
            !this.activeCondition(player) || !player.handZone.hasCard(card)
        ) {
            return false;
        }

        if (!this.selectedCards.includes(card)) {
            if (this.selectedCards.length > this.maxCardsToMulligan) {
                return false;
            }

            this.selectedCards.push(card);
        } else {
            this.selectedCards = this.selectedCards.filter((c) => c !== card);
        }

        player.setSelectedCards(this.selectedCards);
        return true;
    }

    public override waitingPrompt() {
        return {
            menuTitle: 'Waiting for opponent to choose cards to mulligan'
        };
    }

    public override menuCommand(player: Player, arg: string): boolean {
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
        // in the case the command comes as an invalid one
        Contract.fail(`Unexpected menu command: '${arg}'`);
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