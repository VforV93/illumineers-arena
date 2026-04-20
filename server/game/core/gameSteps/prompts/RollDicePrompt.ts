import * as Contract from '../../utils/Contract';
import type Game from '../../Game';
import type { Player } from '../../Player';
import type { IPlayerPromptStateProperties } from '../../PlayerPromptState';
import { PromptType } from '../PromptInterfaces';
import { UiPrompt } from './UiPrompt';

const ROLL_ARG = 'roll';
const ACK_ARG = 'ack';

/**
 * Phase progression:
 *  rolling      – accepting rolls; roll button shown to players who haven't rolled yet
 *  tieLocked    – both players rolled with the same value; rolls are kept so both
 *                 clients can animate, then ack; after acks rolls are cleared and
 *                 the prompt returns to "rolling" for a re-roll
 *  resultsLocked – both players rolled with a different value; rolls are kept so
 *                 both clients can animate, then ack; after acks the ChooseModal
 *                 is queued and the prompt completes
 */
type Phase = 'rolling' | 'tieLocked' | 'resultsLocked';

export class RollDicePrompt extends UiPrompt {
    private rolls = new Map<Player, number>();
    private acks = new Set<Player>();
    private lastTie = false;
    private phase: Phase = 'rolling';

    public constructor(game: Game) {
        super(game);
    }

    protected override activeCondition(_player: Player): boolean {
        return true;
    }

    public override activePromptInternal(player: Player): IPlayerPromptStateProperties {
        const opponent = player.opponent;
        const hasRolled = this.rolls.has(player);
        const myRoll = this.rolls.get(player) ?? null;
        const opponentRoll = opponent ? (this.rolls.get(opponent) ?? null) : null;

        let menuTitle: string;
        switch (this.phase) {
            case 'tieLocked':
                menuTitle = "It's a tie!";
                break;
            case 'resultsLocked':
                menuTitle = 'Dice rolled!';
                break;
            default:
                menuTitle = hasRolled ? 'Waiting for opponent to roll...' : 'Rolling...';
        }

        return {
            menuTitle,
            promptTitle: 'Roll for First Player',
            promptUuid: this.uuid,
            promptType: PromptType.RollDice,
            // Roll button is only present in the rolling phase and only for players
            // who haven't rolled yet. The client sends this button automatically
            // (no manual click required).
            buttons: this.phase === 'rolling' && !hasRolled
                ? [{ text: 'Roll', arg: ROLL_ARG, disabled: false }]
                : [],
            diceRollState: {
                myRoll,
                opponentRoll,
                isTie: this.lastTie,
                hasRolled,
            },
        };
    }

    public override menuCommand(player: Player, arg: string): boolean {
        if (arg === ACK_ARG) {
            return this.handleAck(player);
        }
        if (arg === ROLL_ARG) {
            return this.handleRoll(player);
        }
        return false;
    }

    private handleRoll(player: Player): boolean {
        if (this.phase !== 'rolling') {
            return false;
        }
        if (this.rolls.has(player)) {
            return false;
        }

        const roll = Math.floor(this.game.randomGenerator() * 6) + 1;
        this.rolls.set(player, roll);
        this.game.addMessage('{0} rolled a {1}', player, roll);

        const players = this.game.getPlayers();
        const allRolled = players.every((p) => this.rolls.has(p));

        if (allRolled) {
            const [a, b] = players;
            const rollA = this.rolls.get(a) ?? 0;
            const rollB = this.rolls.get(b) ?? 0;

            if (rollA === rollB) {
                // Tie: enter tieLocked so both clients can animate the tied values
                // before the rolls are cleared. Rolls are NOT cleared yet.
                this.lastTie = true;
                this.phase = 'tieLocked';
                this.autoAckBots();
            } else {
                // Winner decided: enter resultsLocked so both clients can animate
                // before the ChooseModal is queued.
                this.lastTie = false;
                this.phase = 'resultsLocked';
                this.autoAckBots();
            }
        } else {
            this.lastTie = false;
        }

        return true;
    }

    private handleAck(player: Player): boolean {
        if (this.phase === 'rolling') {
            return false;
        }
        if (this.acks.has(player)) {
            return false;
        }

        this.acks.add(player);
        this.tryFinishAfterAcks();
        return true;
    }

    private autoAckBots(): void {
        for (const p of this.game.getPlayers()) {
            if (typeof p.id === 'string' && p.id.startsWith('bot_')) {
                this.acks.add(p);
            }
        }
        this.tryFinishAfterAcks();
    }

    private tryFinishAfterAcks(): void {
        const players = this.game.getPlayers();
        if (!players.every((p) => this.acks.has(p))) {
            return;
        }

        if (this.phase === 'tieLocked') {
            // Both players saw the tied animation — clear rolls and re-prompt.
            this.rolls.clear();
            this.acks.clear();
            this.phase = 'rolling';
            return;
        }

        // resultsLocked: both players saw the winner animation — queue ChooseModal.
        const [a, b] = players;
        const rollA = this.rolls.get(a) ?? 0;
        const rollB = this.rolls.get(b) ?? 0;
        const winner = rollA > rollB ? a : b;
        this.game.addMessage('{0} won the dice roll', winner);
        this.queueChooseFirstPlayerPrompt(winner);
        this.complete();
    }

    private queueChooseFirstPlayerPrompt(winner: Player) {
        Contract.assertNotNullLike(winner);

        this.game.firstPlayerChooser = winner;

        this.game.promptWithHandlerMenu(winner, {
            promptType: PromptType.ChooseModal,
            activePromptTitle: 'You won the dice roll. Choose the player to start:',
            waitingPromptTitle: 'Waiting for opponent to choose the player to start',
            source: 'Choose First Player',
            timerDurationSeconds: 30,
            choices: ['Yourself', 'Opponent'],
            handlers: [
                () => {
                    this.game.initialFirstPlayer = winner;
                    this.game.firstPlayerChooser = null;
                },
                () => {
                    this.game.initialFirstPlayer = winner.opponent;
                    this.game.firstPlayerChooser = null;
                },
            ],
        });
    }
}
