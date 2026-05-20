import type Game from '../../Game';
import type { Player } from '../../Player';
import type { IPlayerPromptStateProperties } from '../../PlayerPromptState';
import { PromptType } from '../PromptInterfaces';
import { UiPrompt } from './UiPrompt';

const ROLL_ARG = 'roll';
const ACK_ARG = 'ack';

/**
 * Uniform random ordered pair (a, b) with a, b in 1..6 and a != b (30 equally likely outcomes).
 */
function rollDistinctOrderedPair(rng: () => number): [number, number] {
    const idx = Math.floor(rng() * 30);
    const first = Math.floor(idx / 5) + 1;
    let second = (idx % 5) + 1;
    if (second >= first) {
        second++;
    }
    return [first, second];
}

/**
 * Phase progression:
 *  rolling       – accepting rolls; roll button shown to players who haven't rolled yet
 *  resultsLocked – both players rolled; if they tied, rolls are replaced with a fresh
 *                  distinct pair before leaving this handler so there is always a winner.
 *                  Rolls are kept so clients can animate, then ack; after acks the
 *                  ChooseModal is queued and the prompt completes
 */
type Phase = 'rolling' | 'resultsLocked';

export class RollDicePrompt extends UiPrompt {
    // pendingRolls holds each player's raw roll as soon as they click Roll.
    // It is never sent to clients, so a tie-break rewrite is invisible to them.
    private pendingRolls = new Map<Player, number>();
    // rolls holds the final (possibly tie-broken) values and is what clients read.
    // It is only populated once both players have rolled and any tie is resolved.
    private rolls = new Map<Player, number>();
    private acks = new Set<Player>();
    private phase: Phase = 'rolling';

    public constructor(game: Game) {
        super(game);
    }

    protected override activeCondition(_player: Player): boolean {
        return true;
    }

    public override activePromptInternal(player: Player): IPlayerPromptStateProperties {
        const opponent = player.opponent;
        const hasRolled = this.pendingRolls.has(player);
        const myRoll = this.rolls.get(player) ?? null;
        const opponentRoll = opponent ? (this.rolls.get(opponent) ?? null) : null;

        let menuTitle: string;
        switch (this.phase) {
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
                isTie: false,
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
        if (this.pendingRolls.has(player)) {
            return false;
        }

        const roll = Math.floor(this.game.randomGenerator.next() * 6) + 1;
        this.pendingRolls.set(player, roll);
        this.game.addMessage('{0} rolled a {1}', player, roll);

        const players = this.game.getPlayers();
        const allRolled = players.every((p) => this.pendingRolls.has(p));

        if (allRolled) {
            const [a, b] = players;
            let rollA = this.pendingRolls.get(a) ?? 0;
            let rollB = this.pendingRolls.get(b) ?? 0;

            if (rollA === rollB) {
                const tied = rollA;
                const [newA, newB] = rollDistinctOrderedPair(() => this.game.randomGenerator.next());
                rollA = newA;
                rollB = newB;
                this.game.addMessage('Tie at {0}! New rolls: {1} ({2}) vs {3} ({4})', tied, a, newA, b, newB);
            }

            // Commit the final (tie-broken) values to the client-visible map only now,
            // so clients never see a value change mid-animation.
            this.rolls.set(a, rollA);
            this.rolls.set(b, rollB);

            this.phase = 'resultsLocked';
            this.autoAckBots();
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

        // resultsLocked: both players saw the winner animation — set chooser and complete.
        const [a, b] = players;
        const rollA = this.rolls.get(a) ?? 0;
        const rollB = this.rolls.get(b) ?? 0;
        const winner = rollA > rollB ? a : b;
        this.game.addMessage('{0} won the dice roll', winner);
        this.game.firstPlayerChooser = winner;
        this.complete();
    }
}
