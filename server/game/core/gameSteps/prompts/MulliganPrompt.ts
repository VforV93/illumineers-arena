import type { Card } from '../../card/Card';
import type Game from '../../Game';
import type { Player } from '../../Player';
import type { IPlayerPromptStateProperties } from '../../PlayerPromptState';
import * as Contract from '../../utils/Contract';
import { AllPlayerPrompt } from './AllPlayerPrompt';
import { PromptType, SelectCardMode } from '../PromptInterfaces';
import { DeckZoneDestination } from '../../Constants';

export class MulliganPrompt extends AllPlayerPrompt {
    protected selectedCards = new Map<string, Card[]>();
    protected selectableCards = new Map<string, Card[]>();
    protected playersDone = new Map<string, boolean>();

    private nCardsToMulligan: number;

    public constructor(
        game: Game,
    ) {
        super(game);
        for (const player of game.getPlayers()) {
            this.selectedCards[player.name] = [];
            this.playersDone[player.name] = false;
        }
    }

    public override completionCondition(player: Player) {
        return this.playersDone[player.name];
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
        this.game.getPlayers().forEach((player) => {
            // cards are only selectable until we've selected as many as allowed
            if (!this.selectableCards[player.name] && !this.completionCondition(player)) {
                this.selectableCards[player.name] = player.hand;
            } else if (this.completionCondition(player)) {
                this.selectableCards[player.name] = [];
            }
            player.setSelectableCards(this.selectableCards[player.name]);
        });
    }

    public override activePromptInternal(): IPlayerPromptStateProperties {
        return {
            selectCardMode: SelectCardMode.Single,
            menuTitle: 'Select up to 7 cards to mulligan',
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

        if (!this.selectedCards[player.name].includes(card)) {
            if (this.selectedCards[player.name].length === this.nCardsToMulligan) {
                return false;
            }

            this.selectedCards[player.name].push(card);
        } else {
            this.selectedCards[player.name] = this.selectedCards[player.name].filter((c) => c !== card);
        }

        player.setSelectedCards(this.selectedCards[player.name]);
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
            if (this.selectedCards[player.name].length < this.nCardsToMulligan) {
                return false;
            }
            this.playersDone[player.name] = true;
            return true;
        }
        // in the case the command comes as an invalid one
        Contract.fail(`Unexpected menu command: '${arg}'`);
    }

    protected mulliganSelectedCards(player: Player) {
        const cardsToMulligan = this.selectedCards[player.name];
        if (cardsToMulligan.length > 0) {
            for (const card of this.selectedCards[player.name]) {
                card.moveTo(DeckZoneDestination.DeckBottom);
            }
            player.shuffleDeck();
            player.drawCardsToHand(cardsToMulligan.length);
            this.game.addMessage('{0} has mulligan {1} {2}', player, cardsToMulligan.length, cardsToMulligan.length === 1 ? 'card' : 'cards');
        } else {
            this.game.addMessage('{0} has not mulliganed any cards', player);
        }
    }

    public override complete() {
        this.game.getPlayers().forEach((player) => this.mulliganSelectedCards(player));

        return super.complete();
    }
}
