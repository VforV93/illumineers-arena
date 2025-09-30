import type { Card } from '../../card/Card';
import type Game from '../../Game';
import type { Player } from '../../Player';
import type { IPlayerPromptStateProperties } from '../../PlayerPromptState';
import * as Contract from '../../utils/Contract';
import { PromptType, SelectCardMode } from '../PromptInterfaces';
import { SinglePlayerPrompt } from './SinglePlayerPrompt';

export class InkPrompt extends SinglePlayerPrompt {
    protected selectedCards = new Map<string, Card[]>();
    protected selectableCards = new Map<string, Card[]>();
    protected playersDone = new Map<string, boolean>();

    public constructor(
        game: Game,
        private readonly nCardsToResource: number
    ) {
        super(game, game.getActivePlayer());
        this.selectedCards[this.player.name] = [];
        this.playersDone[this.player.name] = false;
    }

    public completionCondition(player: Player) {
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
        // cards are only selectable until we've selected as many as allowed
        if (!this.selectableCards[this.player.name] && !this.completionCondition(this.player)) {
            this.selectableCards[this.player.name] = this.player.hand.filter((card) => card.inkable);
        } else if (this.completionCondition(this.player)) {
            this.selectableCards[this.player.name] = [];
        }
        this.player.setSelectableCards(this.selectableCards[this.player.name]);
    }

    public override activePromptInternal(): IPlayerPromptStateProperties {
        let promptText = null;
        if (this.nCardsToResource !== 1) {
            promptText = `Select ${this.nCardsToResource} cards to resource`;
        } else {
            promptText = 'Select 1 card to resource';
        }

        return {
            selectCardMode: this.nCardsToResource === 1 ? SelectCardMode.Single : SelectCardMode.Multiple,
            menuTitle: promptText,
            buttons: [{ text: 'Done', arg: 'done' }],
            promptTitle: 'Resource Step',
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
            if (this.selectedCards[player.name].length === this.nCardsToResource) {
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
            menuTitle: 'Waiting for opponent to choose cards to ink'
        };
    }

    public override menuCommand(player: Player, arg: string): boolean {
        if (arg === 'done') {
            if (this.completionCondition(player)) {
                return false;
            }
            if (this.selectedCards[player.name].length < this.nCardsToResource) {
                return false;
            }
            this.playersDone[player.name] = true;
            return true;
        }
        // in the case the command comes as an invalid one
        Contract.fail(`Unexpected menu command: '${arg}'`);
    }

    protected InkSelectedCards(player: Player) {
        if (this.selectedCards[player.name].length > 0) {
            for (const card of this.selectedCards[player.name]) {
                player.resourceCard(card, false, true);
            }
            player.numInkableCards -= this.selectedCards[player.name].length;
            this.game.addMessage('{0} has inked {1} {2} from hand', player, this.selectedCards[player.name].length, this.selectedCards[player.name].length === 1 ? 'card' : 'cards');
        } else {
            this.game.addMessage('{0} has not inked any cards', player);
        }
    }

    public override complete() {
        this.InkSelectedCards(this.player);
        return super.complete();
    }
}
