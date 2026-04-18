import type { GamesToWinMode, LorcanaGameFormat, MatchmakingType } from '../../LorcanaGameFormat';
import type {
    GameResult,
    IColorMatchupRecord,
    IDeckStatsEntity,
    IRecentGameResult,
    IStatBlock,
    IStatBreakdown,
    IWinLossRecord,
} from '../../services/MongoDBInterfaces';
import { BOT_DECK_COLORS } from '../../bot/BotDeckProvider';
import type { getMongoDbServiceAsync } from '../../services/MongoDBService';

type MongoService = NonNullable<Awaited<ReturnType<typeof getMongoDbServiceAsync>>>;

export interface IDeckStatsBreakdownContext {
    matchmakingType: MatchmakingType;
    format: LorcanaGameFormat;
    mode: GamesToWinMode;
    setId: string;
}

type IRecentResultsContext = Pick<IRecentGameResult, 'setId' | 'matchmakingType' | 'mode' | 'format'>;

export const RECENT_RESULTS_PER_CONTEXT = 10;

export function createEmptyWinLossRecord(): IWinLossRecord {
    return { wins: 0, losses: 0, draws: 0 };
}

export function createEmptyStatBlock(): IStatBlock {
    return {
        total: createEmptyWinLossRecord(),
        otp: createEmptyWinLossRecord(),
        otd: createEmptyWinLossRecord(),
    };
}

export function updateStatBlock(block: IStatBlock, result: GameResult, wasOtp: boolean): void {
    const otpOrOtdRecord = wasOtp ? block.otp : block.otd;

    if (result === 'win') {
        block.total.wins += 1;
        otpOrOtdRecord.wins += 1;
        return;
    }

    if (result === 'loss') {
        block.total.losses += 1;
        otpOrOtdRecord.losses += 1;
        return;
    }

    block.total.draws += 1;
    otpOrOtdRecord.draws += 1;
}

export function updateByTurnRecord(
    byTurn: Record<number, IStatBlock>,
    turnNumber: number,
    result: GameResult,
    wasOtp: boolean
): void {
    if (!byTurn[turnNumber]) {
        byTurn[turnNumber] = createEmptyStatBlock();
    }
    updateStatBlock(byTurn[turnNumber], result, wasOtp);
}

export function createEmptyDeckStats(deckId: string, userId: string, updatedAt: string): IDeckStatsEntity {
    return {
        deckId,
        userId,
        overall: createEmptyStatBlock(),
        overallMatch: createEmptyStatBlock(),
        overallByTurn: {},
        overallMatchByTurn: {},
        breakdowns: [],
        recentResults: [],
        updatedAt,
    };
}

export function findOrCreateBreakdown(
    stats: IDeckStatsEntity,
    context: IDeckStatsBreakdownContext
): IStatBreakdown {
    const existingBreakdown = stats.breakdowns.find(
        (breakdown) =>
            breakdown.matchmakingType === context.matchmakingType &&
            breakdown.format === context.format &&
            breakdown.mode === context.mode &&
            breakdown.setId === context.setId
    );

    if (existingBreakdown) {
        return existingBreakdown;
    }

    const breakdown: IStatBreakdown = {
        matchmakingType: context.matchmakingType,
        format: context.format,
        mode: context.mode,
        setId: context.setId,
        stats: createEmptyStatBlock(),
        matchups: [],
        currentWinStreak: 0,
        longestWinStreak: 0,
        byTurn: {},
        byTurnMatch: {},
    };

    stats.breakdowns.push(breakdown);
    return breakdown;
}

export function findOrCreateMatchup(
    matchups: IColorMatchupRecord[],
    opponentColors: string
): IColorMatchupRecord {
    const existingMatchup = matchups.find((matchup) => matchup.opponentColors === opponentColors);
    if (existingMatchup) {
        return existingMatchup;
    }

    const matchup: IColorMatchupRecord = {
        opponentColors,
        total: createEmptyWinLossRecord(),
        otp: createEmptyWinLossRecord(),
        otd: createEmptyWinLossRecord(),
    };

    matchups.push(matchup);
    return matchup;
}

export function updateWinStreak(
    breakdown: Pick<IStatBreakdown, 'currentWinStreak' | 'longestWinStreak'>,
    result: GameResult
): void {
    if (result === 'win') {
        breakdown.currentWinStreak += 1;
        if (breakdown.currentWinStreak > breakdown.longestWinStreak) {
            breakdown.longestWinStreak = breakdown.currentWinStreak;
        }
        return;
    }

    breakdown.currentWinStreak = 0;
}

export function updateMatchWinStreak(breakdown: IStatBreakdown, matchResult: GameResult): void {
    if (breakdown.currentMatchWinStreak === undefined) {
        breakdown.currentMatchWinStreak = 0;
    }
    if (breakdown.longestMatchWinStreak === undefined) {
        breakdown.longestMatchWinStreak = 0;
    }
    if (matchResult === 'win') {
        breakdown.currentMatchWinStreak++;
        if (breakdown.currentMatchWinStreak > breakdown.longestMatchWinStreak) {
            breakdown.longestMatchWinStreak = breakdown.currentMatchWinStreak;
        }
    } else {
        breakdown.currentMatchWinStreak = 0;
    }
}

/**
 * Resolves opponent ink colors as a sorted slash-joined string (e.g. "Amber/Steel").
 * Tries the DB deck entity first, falls back to BOT_DECK_COLORS for bot decks.
 */
export async function resolveOpponentColorsAsync(
    mongoService: MongoService,
    opponentUserId: string | undefined,
    opponentDeckId: string | undefined,
): Promise<string> {
    if (opponentDeckId) {
        if (opponentUserId) {
            const opponentDeck = await mongoService.getDeckAsync(opponentUserId, opponentDeckId);
            if (opponentDeck?.deck?.ink_colors) {
                return [...opponentDeck.deck.ink_colors].sort().join('/');
            }
        }
        const botColors = BOT_DECK_COLORS[opponentDeckId];
        if (botColors) {
            return [...botColors].sort().join('/');
        }
    }
    return 'unknown';
}

export function createRecentResultsContextKey(result: IRecentResultsContext): string {
    return `${result.setId}|${result.matchmakingType}|${result.mode}|${result.format}`;
}

export function pruneRecentResults(results: IRecentGameResult[]): IRecentGameResult[] {
    const countByContext = new Map<string, number>();
    const keptResults: IRecentGameResult[] = [];

    for (const result of results) {
        const contextKey = createRecentResultsContextKey(result);
        const countForContext = countByContext.get(contextKey) ?? 0;
        if (countForContext >= RECENT_RESULTS_PER_CONTEXT) {
            continue;
        }

        keptResults.push(result);
        countByContext.set(contextKey, countForContext + 1);
    }

    return keptResults;
}
