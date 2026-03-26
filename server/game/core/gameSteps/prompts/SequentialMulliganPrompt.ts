import type { Card } from '../../card/Card';
import type Game from '../../Game';
import type { Player } from '../../Player';
import { DeckZoneDestination } from '../../Constants';
import type { IDisplayCardsSelectProperties } from '../PromptInterfaces';
import { DisplayCardsForSelectionPrompt } from './DisplayCardsForSelectionPrompt';

export class SequentialMulliganPrompt extends DisplayCardsForSelectionPrompt {
    private mulliganedCardsCount = 0;

    public constructor(
        game: Game,
        player: Player,
        firstPlayerMulliganCount: number,
    ) {
        game.currentMulliganPlayer = player;

        const isFirstPlayer = firstPlayerMulliganCount === -1;
        const maxCardsToMulligan = 7;

        const menuTitle = isFirstPlayer
            ? 'Select up to 7 cards to mulligan'
            : `Select up to 7 cards to mulligan (opponent mulliganed ${firstPlayerMulliganCount} cards)`;

        const properties: IDisplayCardsSelectProperties = {
            displayCards: player.hand as Card[],
            source: 'Mulligan Step',
            activePromptTitle: menuTitle,
            waitingPromptTitle: 'Waiting for opponent to choose cards to mulligan',
            promptTitle: 'Mulligan Step',
            maxCards: maxCardsToMulligan,
            canChooseFewer: true,
            selectedCardsButtonText: 'Done',
            noSelectedCardsButtonText: 'Done',
            selectedCardsHandler: (cards: Card[]) => {
                this.mulliganSelectedCards(cards);
            }
        };

        super(game, player, properties);
    }

    protected override getTimerDurationSeconds(): number {
        return 45;
    }

    protected mulliganSelectedCards(selectedCards: Card[]) {
        this.mulliganedCardsCount = selectedCards.length;

        if (selectedCards.length > 0) {
            for (const card of selectedCards) {
                card.moveTo(DeckZoneDestination.DeckBottom);
            }
            this.choosingPlayer.drawCardsToHand(selectedCards.length);
            this.game.addMessage('{0} has mulligan {1} {2}', this.choosingPlayer, selectedCards.length, selectedCards.length === 1 ? 'card' : 'cards');
            this.choosingPlayer.shuffleDeck();
        } else {
            this.game.addMessage('{0} has not mulliganed any cards', this.choosingPlayer);
        }

        this.game.currentMulliganPlayer = null;
    }

    public getMulliganCount(): number {
        return this.mulliganedCardsCount;
    }
}
