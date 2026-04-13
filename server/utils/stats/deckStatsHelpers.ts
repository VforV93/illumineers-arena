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
