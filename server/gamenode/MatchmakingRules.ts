import type { PreviousMatchEntry, QueuedPlayer } from './QueueHandler';

export interface IMatchmakingPlayerEntry {
    player: QueuedPlayer;
    previousMatch?: PreviousMatchEntry;
}

export interface IMatchmakingRule {
    canMatch(player1: IMatchmakingPlayerEntry, player2: IMatchmakingPlayerEntry): boolean;
}

/**
 * Collection of predefined matchmaking rules & values
 */
export const MatchmakingRule = {
    /**
     * A matchmaking rule that prevents players from rematching
     * within a specified cooldown period.
     *
     * @param cooldownSeconds The cooldown period in seconds
     * @returns An instance of IMatchmakingRule enforcing the cooldown
     */
    rematchCooldown: (cooldownSeconds: number): IMatchmakingRule => {
        return new RematchCooldownRule(cooldownSeconds);
    },

    /**
     * A matchmaking rule that matches players within an MMR range that
     * expands over time as they wait in the queue.
     *
     * @param baseRange MMR range for the initial wait period (e.g. 150)
     * @param expandedRange MMR range after the base period (e.g. 250)
     * @param baseTimeMs Duration of the initial period in ms (e.g. 10000)
     * @param expandedTimeMs Duration after which all players can match (e.g. 20000)
     * @returns An instance of IMatchmakingRule enforcing MMR proximity
     */
    mmrRange: (baseRange: number, expandedRange: number, baseTimeMs: number, expandedTimeMs: number): IMatchmakingRule => {
        return new MmrRangeRule(baseRange, expandedRange, baseTimeMs, expandedTimeMs);
    },
};

class MmrRangeRule implements IMatchmakingRule {
    private readonly baseRange: number;
    private readonly expandedRange: number;
    private readonly baseTimeMs: number;
    private readonly expandedTimeMs: number;

    public constructor(baseRange: number, expandedRange: number, baseTimeMs: number, expandedTimeMs: number) {
        this.baseRange = baseRange;
        this.expandedRange = expandedRange;
        this.baseTimeMs = baseTimeMs;
        this.expandedTimeMs = expandedTimeMs;
    }

    public canMatch(playerEntry1: IMatchmakingPlayerEntry, playerEntry2: IMatchmakingPlayerEntry): boolean {
        const mmr1 = playerEntry1.player.mmr;
        const mmr2 = playerEntry2.player.mmr;

        // If either player has no MMR, allow match (fallback to non-MMR matching)
        if (mmr1 == null || mmr2 == null) {
            return true;
        }

        const mmrDiff = Math.abs(mmr1 - mmr2);
        const now = Date.now();

        // Use the LONGER waiting time to determine the range
        const p1WaitMs = playerEntry1.player.queueJoinedAt != null ? now - playerEntry1.player.queueJoinedAt : 0;
        const p2WaitMs = playerEntry2.player.queueJoinedAt != null ? now - playerEntry2.player.queueJoinedAt : 0;
        const maxWaitMs = Math.max(p1WaitMs, p2WaitMs);

        // After expandedTimeMs: match anyone
        if (maxWaitMs >= this.expandedTimeMs) {
            return true;
        }

        // After baseTimeMs: use expanded range
        if (maxWaitMs >= this.baseTimeMs) {
            return mmrDiff <= this.expandedRange;
        }

        // Default: use base range
        return mmrDiff <= this.baseRange;
    }
}

class RematchCooldownRule implements IMatchmakingRule {
    private cooldownMs: number;

    public constructor(cooldownSeconds: number) {
        this.cooldownMs = cooldownSeconds * 1000;
    }

    public canMatch(playerEntry1: IMatchmakingPlayerEntry, playerEntry2: IMatchmakingPlayerEntry): boolean {
        const now = Date.now();

        const p1PreviousMatch = playerEntry1.previousMatch;
        const p2PreviousMatch = playerEntry2.previousMatch;
        if (
            p1PreviousMatch &&
            p1PreviousMatch.opponentUserId === playerEntry2.player.user.getId() &&
            this.isWithinCooldown(p1PreviousMatch.endTimestamp, now)
        ) {
            return false;
        }

        if (
            p2PreviousMatch &&
            p2PreviousMatch.opponentUserId === playerEntry1.player.user.getId() &&
            this.isWithinCooldown(p2PreviousMatch.endTimestamp, now)
        ) {
            return false;
        }

        return true;
    }

    private isWithinCooldown(endTimestamp: number, now: number): boolean {
        return now - endTimestamp <= this.cooldownMs;
    }
}
