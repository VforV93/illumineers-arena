import type { LorcanaGameFormat, MatchmakingType, GamesToWinMode } from '../LorcanaGameFormat';
import type { GameResult, IDeckStatsEntity } from './MongoDBInterfaces';
import { getMongoDbServiceAsync } from './MongoDBService';
import { logger } from '../logger';
import {
    createEmptyDeckStats,
    createEmptyStatBlock,
    findOrCreateBreakdown,
    findOrCreateMatchup,
    pruneRecentResults,
    resolveOpponentColorsAsync,
    updateByTurnRecord,
    updateMatchWinStreak,
    updateStatBlock,
    updateWinStreak,
} from '../utils/stats/deckStatsHelpers';

export interface IGameStatsContext {
    deckId: string;
    userId: string;
    opponentColors: string;
    format: LorcanaGameFormat;
    mode: GamesToWinMode;
    setId: string;
    matchmakingType: MatchmakingType;
}

export interface IGameStatsEntry {
    result: GameResult;
    wasOtp: boolean;
    turnNumber: number;
    gameId: string;
    playedAt: string;
}

type MongoService = NonNullable<Awaited<ReturnType<typeof getMongoDbServiceAsync>>>;

export class DeckStatsService {
    /**
     * Records a single game result, and optionally a match result, for a player's deck.
     * Used for Bo1 games (where the game result is also the match result) and for the
     * final game of a Bo3 set when the match completes via normal game-end.
     */
    public async recordGameAsync(
        ctx: IGameStatsContext,
        game: IGameStatsEntry,
        matchResult?: { result: GameResult; wasOtpMatch: boolean }
    ): Promise<void> {
        const mongoService = await getMongoDbServiceAsync();
        if (!mongoService) {
            logger.warn('DeckStatsService.recordGameAsync: MongoDB unavailable, skipping stats update', { deckId: ctx.deckId });
            return;
        }

        const deckStats = await this.loadOrCreateDeckStats(mongoService, ctx.deckId, ctx.userId, game.playedAt);
        this.applyGameStats(deckStats, ctx, game);
        if (matchResult !== undefined) {
            this.applyMatchStats(deckStats, ctx, matchResult, game.turnNumber);
        }
        deckStats.updatedAt = game.playedAt;
        await mongoService.upsertDeckStatsAsync(deckStats);
        logger.info('DeckStatsService.recordGameAsync: Updated deck stats', { deckId: ctx.deckId, userId: ctx.userId, result: game.result });
    }

    /**
     * Records all buffered per-game stats plus the final game stats and match result for a
     * completed Bo3 set. Performs a single DB load and a single DB save.
     */
    public async recordBo3CompletionAsync(
        ctx: IGameStatsContext,
        pendingGames: IGameStatsEntry[],
        finalGame: IGameStatsEntry,
        matchResult: { result: GameResult; wasOtpMatch: boolean }
    ): Promise<void> {
        const mongoService = await getMongoDbServiceAsync();
        if (!mongoService) {
            logger.warn('DeckStatsService.recordBo3CompletionAsync: MongoDB unavailable, skipping stats update', { deckId: ctx.deckId });
            return;
        }

        const playedAt = finalGame.playedAt;
        const deckStats = await this.loadOrCreateDeckStats(mongoService, ctx.deckId, ctx.userId, playedAt);

        for (const pending of pendingGames) {
            this.applyGameStats(deckStats, ctx, pending);
        }
        this.applyGameStats(deckStats, ctx, finalGame);
        this.applyMatchStats(deckStats, ctx, matchResult, finalGame.turnNumber);

        deckStats.updatedAt = playedAt;
        await mongoService.upsertDeckStatsAsync(deckStats);
        logger.info('DeckStatsService.recordBo3CompletionAsync: Updated deck stats (Bo3 completion)', { deckId: ctx.deckId, userId: ctx.userId, matchResult: matchResult.result });
    }

    /**
     * Records all buffered per-game stats and a match result for a Bo3 set that ended between
     * games (via concession or timeout). No new game entry is provided.
     * Performs a single DB load and a single DB save.
     */
    public async recordBo3ConcessionAsync(
        ctx: IGameStatsContext,
        pendingGames: IGameStatsEntry[],
        matchResult: { result: GameResult; wasOtpMatch: boolean }
    ): Promise<void> {
        const mongoService = await getMongoDbServiceAsync();
        if (!mongoService) {
            logger.warn('DeckStatsService.recordBo3ConcessionAsync: MongoDB unavailable, skipping stats update', { deckId: ctx.deckId });
            return;
        }

        const playedAt = new Date().toISOString();
        const deckStats = await this.loadOrCreateDeckStats(mongoService, ctx.deckId, ctx.userId, playedAt);

        for (const pending of pendingGames) {
            this.applyGameStats(deckStats, ctx, pending);
        }
        this.applyMatchStats(deckStats, ctx, matchResult);

        deckStats.updatedAt = playedAt;
        await mongoService.upsertDeckStatsAsync(deckStats);
        logger.info('DeckStatsService.recordBo3ConcessionAsync: Updated deck stats (Bo3 concession/timeout)', { deckId: ctx.deckId, userId: ctx.userId, matchResult: matchResult.result });
    }

    private async loadOrCreateDeckStats(mongoService: MongoService, deckId: string, userId: string, updatedAt: string): Promise<IDeckStatsEntity> {
        return (await mongoService.getDeckStatsAsync(deckId)) ?? createEmptyDeckStats(deckId, userId, updatedAt);
    }

    /**
     * Applies one game's per-game stats to the deck stats document.
     * Updates overall, breakdown, matchup, win streak, byTurn, and recentResults.
     */
    private applyGameStats(doc: IDeckStatsEntity, ctx: IGameStatsContext, game: IGameStatsEntry): void {
        const { result, wasOtp, turnNumber, gameId, playedAt } = game;
        const { opponentColors, matchmakingType, format, mode, setId } = ctx;

        // 1. Overall
        updateStatBlock(doc.overall, result, wasOtp);

        // 2. Breakdown
        const breakdown = findOrCreateBreakdown(doc, { matchmakingType, format, mode, setId });

        // 3. Breakdown stats
        updateStatBlock(breakdown.stats, result, wasOtp);

        // 4. Matchup within breakdown
        const matchup = findOrCreateMatchup(breakdown.matchups, opponentColors);
        updateStatBlock(matchup, result, wasOtp);

        // 5. Win streak
        updateWinStreak(breakdown, result);

        // 6. By-turn records
        updateByTurnRecord(doc.overallByTurn, turnNumber, result, wasOtp);
        updateByTurnRecord(breakdown.byTurn, turnNumber, result, wasOtp);

        // 7. Recent results (newest first)
        doc.recentResults.unshift({
            gameId,
            result,
            opponentColors,
            matchmakingType,
            format,
            mode,
            setId,
            otp: wasOtp,
            playedAt,
            turnNumber,
        });
        doc.recentResults = pruneRecentResults(doc.recentResults);
    }

    /**
     * Applies match-level stats to the deck stats document.
     * Updates overallMatch, breakdown.matchStats, matchMatchups, matchWinStreak, and matchByTurn.
     */
    private applyMatchStats(
        doc: IDeckStatsEntity,
        ctx: IGameStatsContext,
        matchResult: { result: GameResult; wasOtpMatch: boolean },
        turnNumber?: number
    ): void {
        const { result, wasOtpMatch } = matchResult;
        const { opponentColors, matchmakingType, format, mode, setId } = ctx;

        // Overall match
        if (!doc.overallMatch) {
            doc.overallMatch = createEmptyStatBlock();
        }
        updateStatBlock(doc.overallMatch, result, wasOtpMatch);

        // Breakdown match stats
        const breakdown = findOrCreateBreakdown(doc, { matchmakingType, format, mode, setId });
        if (!breakdown.matchStats) {
            breakdown.matchStats = createEmptyStatBlock();
        }
        updateStatBlock(breakdown.matchStats, result, wasOtpMatch);

        // Match matchups
        if (!breakdown.matchMatchups) {
            breakdown.matchMatchups = [];
        }
        const matchMatchup = findOrCreateMatchup(breakdown.matchMatchups, opponentColors);
        updateStatBlock(matchMatchup, result, wasOtpMatch);

        // Match win streak
        updateMatchWinStreak(breakdown, result);

        // Match by-turn records
        if (turnNumber !== undefined) {
            updateByTurnRecord(doc.overallMatchByTurn, turnNumber, result, wasOtpMatch);
            updateByTurnRecord(breakdown.byTurnMatch, turnNumber, result, wasOtpMatch);
        }
    }
}

/**
 * Builds a stats context for a player, using the MongoService to resolve the opponent's ink colors.
 * Returns null if stats should be skipped (unauthenticated user, missing deck, built-in deck, or
 * wrong matchmaking type).
 */
export async function buildStatsContextAsync(
    mongoService: MongoService,
    deckId: string,
    userId: string,
    opponentUserId: string | undefined,
    opponentDeckId: string | undefined,
    format: LorcanaGameFormat,
    mode: GamesToWinMode,
    setId: string,
    matchmakingType: MatchmakingType
): Promise<IGameStatsContext | null> {
    const updatingDeckEntity = await mongoService.getDeckAsync(userId, deckId);
    if (updatingDeckEntity?.deck?.isBuiltInDeck) {
        return null;
    }

    const opponentColors = await resolveOpponentColorsAsync(mongoService, opponentUserId, opponentDeckId);

    return {
        deckId,
        userId,
        opponentColors,
        format,
        mode,
        setId,
        matchmakingType,
    };
}
