/**
 * aggregateRollupStats.ts
 *
 * Rolls up dailyGameStats into:
 *   - weeklyGameStats  (one document per ISO calendar week)
 *   - setGameStats     (one document per Lorcana setId — all-time)
 *
 * Source collection:  dailyGameStats
 * Target collections: weeklyGameStats, setGameStats
 *
 * Averages are exact (weighted by game counts).
 * uniquePlayers is an upper bound (player counted once per source day).
 *
 * Usage:
 *   ts-node scripts/aggregateRollupStats.ts [--mode weekly|sets|all] [--from YYYY-MM-DD] [--to YYYY-MM-DD]
 *
 * --from / --to filter which daily docs are read (applies to both modes).
 * Omitting them reads all available daily docs.
 */

import * as dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import process from 'process';
import type {
    IDailyGameStatsEntity,
    IWeeklyGameStatsEntity,
    ISetGameStatsEntity,
    IOtpOtdContextStats,
    IOtpOtdColorPairStats,
    IArchetypeMatchupStats,
} from '../server/services/MongoDBInterfaces';
import { MONGODB_DATABASE_NAME } from '../server/services/MongoDBService';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';
if (!MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is required.');
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

type Mode = 'weekly' | 'sets' | 'all';

function parseArgs(): { mode: Mode; from: string | null; to: string | null } {
    const args = process.argv.slice(2);
    let mode: Mode = 'all';
    let from: string | null = null;
    let to: string | null = null;
    for (let i = 0; i < args.length; i++) {
        if (args[i] === '--mode' && args[i + 1]) {
            mode = args[++i] as Mode;
        } else if (args[i] === '--from' && args[i + 1]) {
            from = args[++i];
        } else if (args[i] === '--to' && args[i + 1]) {
            to = args[++i];
        }
    }
    return { mode, from, to };
}

// ---------------------------------------------------------------------------
// ISO week helpers
// ---------------------------------------------------------------------------

function isoWeekOf(dateStr: string): { year: number; week: number } {
    const d = new Date(`${dateStr}T00:00:00.000Z`);
    // Shift to the Thursday of the same ISO week to determine the year
    const dayOfWeek = d.getUTCDay() || 7; // Sun=7
    const thursday = new Date(d);
    thursday.setUTCDate(d.getUTCDate() + (4 - dayOfWeek));
    const year = thursday.getUTCFullYear();
    // First Monday of that year's ISO week 1 = Jan 4 minus its ISO day offset
    const jan4 = new Date(Date.UTC(year, 0, 4));
    const jan4Day = jan4.getUTCDay() || 7;
    const week1Mon = new Date(jan4);
    week1Mon.setUTCDate(jan4.getUTCDate() - (jan4Day - 1));
    const week = Math.floor((thursday.getTime() - week1Mon.getTime()) / (7 * 86_400_000)) + 1;
    return { year, week };
}

function formatWeekId(year: number, week: number): string {
    return `${year}-W${String(week).padStart(2, '0')}`;
}

function mondayOf(year: number, week: number): string {
    const jan4 = new Date(Date.UTC(year, 0, 4));
    const jan4Day = jan4.getUTCDay() || 7;
    const week1Mon = new Date(jan4);
    week1Mon.setUTCDate(jan4.getUTCDate() - (jan4Day - 1));
    const monday = new Date(week1Mon);
    monday.setUTCDate(week1Mon.getUTCDate() + (week - 1) * 7);
    return monday.toISOString().slice(0, 10);
}

function sundayOf(year: number, week: number): string {
    const mon = new Date(`${mondayOf(year, week)}T00:00:00.000Z`);
    mon.setUTCDate(mon.getUTCDate() + 6);
    return mon.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// In-memory merge helpers
// ---------------------------------------------------------------------------

function round2(n: number | null): number | null {
    return n != null ? Math.round(n * 100) / 100 : null;
}

function mergeRecord(target: Record<string, number>, source: Record<string, number>): void {
    for (const [k, v] of Object.entries(source)) {
        target[k] = (target[k] ?? 0) + v;
    }
}

// Accumulator types that carry weighted-sum state alongside the public fields.
// The _sum* / _cnt* fields are stripped before writing to MongoDB.

interface OtpOtdAcc extends IOtpOtdContextStats {
    _sumDuration: number; _cntDuration: number;
    _sumTurn: number; _cntTurn: number;
}

interface ColorPairAcc extends IOtpOtdColorPairStats {
    _sumDuration: number; _cntDuration: number;
    _sumTurn: number; _cntTurn: number;
}

interface ArchetypeAcc extends IArchetypeMatchupStats {
    _sumDuration: number; _cntDuration: number;
    _sumTurn: number; _cntTurn: number;
}

function accFromOtpOtd(e: IOtpOtdContextStats): OtpOtdAcc {
    return {
        ...e,
        _sumDuration: e.avgDurationMs != null ? e.avgDurationMs * e.totalGames : 0,
        _cntDuration: e.avgDurationMs != null ? e.totalGames : 0,
        _sumTurn: e.avgTurnNumber != null ? e.avgTurnNumber * e.totalGames : 0,
        _cntTurn: e.avgTurnNumber != null ? e.totalGames : 0,
    };
}

function mergeIntoOtpOtd(acc: OtpOtdAcc, e: IOtpOtdContextStats): void {
    acc._sumDuration += e.avgDurationMs != null ? e.avgDurationMs * e.totalGames : 0;
    acc._cntDuration += e.avgDurationMs != null ? e.totalGames : 0;
    acc._sumTurn += e.avgTurnNumber != null ? e.avgTurnNumber * e.totalGames : 0;
    acc._cntTurn += e.avgTurnNumber != null ? e.totalGames : 0;
    acc.totalGames += e.totalGames;
    acc.otpWins += e.otpWins;
    acc.otdWins += e.otdWins;
    acc.draws += e.draws;
    acc.totalMatches += e.totalMatches;
    acc.matchOtpWins += e.matchOtpWins;
    acc.matchOtdWins += e.matchOtdWins;
    acc.matchDraws += e.matchDraws;
    acc.uniquePlayers += e.uniquePlayers; // upper bound
}

function finalizeOtpOtd(map: Map<string, OtpOtdAcc>): IOtpOtdContextStats[] {
    return Array.from(map.values()).map(({ _sumDuration, _cntDuration, _sumTurn, _cntTurn, ...e }) => ({
        ...e,
        avgDurationMs: _cntDuration > 0 ? round2(_sumDuration / _cntDuration) : null,
        avgTurnNumber: _cntTurn > 0 ? round2(_sumTurn / _cntTurn) : null,
    }));
}

function accFromColorPair(e: IOtpOtdColorPairStats): ColorPairAcc {
    return {
        ...e,
        // Ensure structured sub-objects exist even for old data that lacks them
        total: e.total ?? { wins: e.otpWins + e.otdWins, losses: 0, draws: e.draws },
        otp: e.otp ?? { wins: e.otpWins, losses: 0, draws: 0 },
        otd: e.otd ?? { wins: e.otdWins, losses: 0, draws: 0 },
        matchTotal: e.matchTotal ?? { wins: e.matchOtpWins + e.matchOtdWins, losses: 0, draws: e.matchDraws },
        matchOtp: e.matchOtp ?? { wins: e.matchOtpWins, losses: 0, draws: 0 },
        matchOtd: e.matchOtd ?? { wins: e.matchOtdWins, losses: 0, draws: 0 },
        _sumDuration: e.avgDurationMs != null ? e.avgDurationMs * e.totalGames : 0,
        _cntDuration: e.avgDurationMs != null ? e.totalGames : 0,
        _sumTurn: e.avgTurnNumber != null ? e.avgTurnNumber * e.totalGames : 0,
        _cntTurn: e.avgTurnNumber != null ? e.totalGames : 0,
    };
}

function mergeIntoColorPair(acc: ColorPairAcc, e: IOtpOtdColorPairStats): void {
    acc._sumDuration += e.avgDurationMs != null ? e.avgDurationMs * e.totalGames : 0;
    acc._cntDuration += e.avgDurationMs != null ? e.totalGames : 0;
    acc._sumTurn += e.avgTurnNumber != null ? e.avgTurnNumber * e.totalGames : 0;
    acc._cntTurn += e.avgTurnNumber != null ? e.totalGames : 0;
    acc.totalGames += e.totalGames;
    // Merge structured W/L/D breakdown
    const src = e.total ?? { wins: e.otpWins + e.otdWins, losses: 0, draws: e.draws };
    acc.total.wins += src.wins;
    acc.total.losses += src.losses;
    acc.total.draws += src.draws;
    const srcOtp = e.otp ?? { wins: e.otpWins, losses: 0, draws: 0 };
    acc.otp.wins += srcOtp.wins;
    acc.otp.losses += srcOtp.losses;
    acc.otp.draws += srcOtp.draws;
    const srcOtd = e.otd ?? { wins: e.otdWins, losses: 0, draws: 0 };
    acc.otd.wins += srcOtd.wins;
    acc.otd.losses += srcOtd.losses;
    acc.otd.draws += srcOtd.draws;
    acc.totalMatches += e.totalMatches;
    const srcMTotal = e.matchTotal ?? { wins: e.matchOtpWins + e.matchOtdWins, losses: 0, draws: e.matchDraws };
    acc.matchTotal.wins += srcMTotal.wins;
    acc.matchTotal.losses += srcMTotal.losses;
    acc.matchTotal.draws += srcMTotal.draws;
    const srcMOtp = e.matchOtp ?? { wins: e.matchOtpWins, losses: 0, draws: 0 };
    acc.matchOtp.wins += srcMOtp.wins;
    acc.matchOtp.losses += srcMOtp.losses;
    acc.matchOtp.draws += srcMOtp.draws;
    const srcMOtd = e.matchOtd ?? { wins: e.matchOtdWins, losses: 0, draws: 0 };
    acc.matchOtd.wins += srcMOtd.wins;
    acc.matchOtd.losses += srcMOtd.losses;
    acc.matchOtd.draws += srcMOtd.draws;
    // DEPRECATED flat fields — keep in sync
    acc.otpWins += e.otpWins;
    acc.otdWins += e.otdWins;
    acc.draws += e.draws;
    acc.matchOtpWins += e.matchOtpWins;
    acc.matchOtdWins += e.matchOtdWins;
    acc.matchDraws += e.matchDraws;
    acc.uniquePlayers += e.uniquePlayers;
}

function finalizeColorPair(map: Map<string, ColorPairAcc>): IOtpOtdColorPairStats[] {
    return Array.from(map.values()).map(({ _sumDuration, _cntDuration, _sumTurn, _cntTurn, ...e }) => ({
        ...e,
        avgDurationMs: _cntDuration > 0 ? round2(_sumDuration / _cntDuration) : null,
        avgTurnNumber: _cntTurn > 0 ? round2(_sumTurn / _cntTurn) : null,
    }));
}

function accFromArchetype(e: IArchetypeMatchupStats): ArchetypeAcc {
    return {
        ...e,
        _sumDuration: e.avgDurationMs != null ? e.avgDurationMs * e.games : 0,
        _cntDuration: e.avgDurationMs != null ? e.games : 0,
        _sumTurn: e.avgTurnNumber != null ? e.avgTurnNumber * e.games : 0,
        _cntTurn: e.avgTurnNumber != null ? e.games : 0,
    };
}

function mergeIntoArchetype(acc: ArchetypeAcc, e: IArchetypeMatchupStats): void {
    acc._sumDuration += e.avgDurationMs != null ? e.avgDurationMs * e.games : 0;
    acc._cntDuration += e.avgDurationMs != null ? e.games : 0;
    acc._sumTurn += e.avgTurnNumber != null ? e.avgTurnNumber * e.games : 0;
    acc._cntTurn += e.avgTurnNumber != null ? e.games : 0;
    acc.games += e.games;
    acc.sideAWins += e.sideAWins;
    acc.sideBWins += e.sideBWins;
    acc.draws += e.draws;
    acc.sideAOtpWins = (acc.sideAOtpWins ?? 0) + (e.sideAOtpWins ?? 0);
    acc.sideAOtdWins = (acc.sideAOtdWins ?? 0) + (e.sideAOtdWins ?? 0);
    acc.sideBOtpWins = (acc.sideBOtpWins ?? 0) + (e.sideBOtpWins ?? 0);
    acc.sideBOtdWins = (acc.sideBOtdWins ?? 0) + (e.sideBOtdWins ?? 0);
    acc.totalMatches += e.totalMatches;
    acc.matchSideAWins += e.matchSideAWins;
    acc.matchSideBWins += e.matchSideBWins;
    acc.matchDraws += e.matchDraws;
    acc.uniquePlayers += e.uniquePlayers;
}

function finalizeArchetype(map: Map<string, ArchetypeAcc>): IArchetypeMatchupStats[] {
    return Array.from(map.values()).map(({ _sumDuration, _cntDuration, _sumTurn, _cntTurn, ...e }) => ({
        ...e,
        avgDurationMs: _cntDuration > 0 ? round2(_sumDuration / _cntDuration) : null,
        avgTurnNumber: _cntTurn > 0 ? round2(_sumTurn / _cntTurn) : null,
    }));
}

// ---------------------------------------------------------------------------
// Accumulators for the top-level summary fields
// ---------------------------------------------------------------------------

interface SummaryAcc {
    totalGames: number;
    uniquePlayers: number;
    totalDraws: number;
    firstPlayerWins: number;
    firstPlayerGames: number;
    closeGames: number;
    minDurationMs: number | null;
    maxDurationMs: number | null;
    // weighted sums for averages
    _sumDuration: number; _cntDuration: number;
    _sumTurn: number; _cntTurn: number;
    _sumWinnerLore: number; _cntLore: number;
    _sumLoserLore: number;
    _sumLoreDiff: number;
}

function emptySummaryAcc(): SummaryAcc {
    return {
        totalGames: 0, uniquePlayers: 0, totalDraws: 0,
        firstPlayerWins: 0, firstPlayerGames: 0, closeGames: 0,
        minDurationMs: null, maxDurationMs: null,
        _sumDuration: 0, _cntDuration: 0,
        _sumTurn: 0, _cntTurn: 0,
        _sumWinnerLore: 0, _cntLore: 0,
        _sumLoserLore: 0, _sumLoreDiff: 0,
    };
}

function mergeSummary(acc: SummaryAcc, day: IDailyGameStatsEntity): void {
    acc.totalGames += day.totalGames;
    acc.uniquePlayers += day.uniquePlayers;
    acc.totalDraws += day.totalDraws;
    acc.firstPlayerWins += day.firstPlayerWins;
    acc.firstPlayerGames += day.firstPlayerGames;
    acc.closeGames += day.closeGames;

    if (day.minDurationMs != null) {
        acc.minDurationMs = acc.minDurationMs == null ? day.minDurationMs : Math.min(acc.minDurationMs, day.minDurationMs);
    }
    if (day.maxDurationMs != null) {
        acc.maxDurationMs = acc.maxDurationMs == null ? day.maxDurationMs : Math.max(acc.maxDurationMs, day.maxDurationMs);
    }
    if (day.avgDurationMs != null) {
        acc._sumDuration += day.avgDurationMs * day.totalGames;
        acc._cntDuration += day.totalGames;
    }
    if (day.avgTurnNumber != null) {
        acc._sumTurn += day.avgTurnNumber * day.totalGames;
        acc._cntTurn += day.totalGames;
    }
    const nonDraw = day.totalGames - day.totalDraws;
    if (nonDraw > 0) {
        if (day.avgWinnerLore != null) {
            acc._sumWinnerLore += day.avgWinnerLore * nonDraw;
            acc._sumLoserLore += (day.avgLoserLore ?? 0) * nonDraw;
            acc._sumLoreDiff += (day.avgLoreDifference ?? 0) * nonDraw;
            acc._cntLore += nonDraw;
        }
    }
}

function finalizeSummary(acc: SummaryAcc) {
    return {
        totalGames: acc.totalGames,
        uniquePlayers: acc.uniquePlayers,
        totalDraws: acc.totalDraws,
        firstPlayerWins: acc.firstPlayerWins,
        firstPlayerGames: acc.firstPlayerGames,
        closeGames: acc.closeGames,
        minDurationMs: acc.minDurationMs,
        maxDurationMs: acc.maxDurationMs,
        avgDurationMs: acc._cntDuration > 0 ? round2(acc._sumDuration / acc._cntDuration) : null,
        avgTurnNumber: acc._cntTurn > 0 ? round2(acc._sumTurn / acc._cntTurn) : null,
        avgWinnerLore: acc._cntLore > 0 ? round2(acc._sumWinnerLore / acc._cntLore) : null,
        avgLoserLore: acc._cntLore > 0 ? round2(acc._sumLoserLore / acc._cntLore) : null,
        avgLoreDifference: acc._cntLore > 0 ? round2(acc._sumLoreDiff / acc._cntLore) : null,
    };
}

// ---------------------------------------------------------------------------
// Weekly rollup
// ---------------------------------------------------------------------------

async function rollupWeekly(
    db: ReturnType<MongoClient['db']>,
    dailyDocs: IDailyGameStatsEntity[]
): Promise<void> {
    console.log('\n--- Weekly rollup ---');

    // Group daily docs by ISO week
    const byWeek = new Map<string, IDailyGameStatsEntity[]>();
    for (const doc of dailyDocs) {
        const { year, week } = isoWeekOf(doc.date);
        const weekId = formatWeekId(year, week);
        const bucket = byWeek.get(weekId);
        if (bucket) {
            bucket.push(doc);
        } else {
            byWeek.set(weekId, [doc]);
        }
    }

    const collection = db.collection<IWeeklyGameStatsEntity>('weeklyGameStats');
    await collection.createIndex({ weekId: 1 }, { unique: true });

    const computedAt = new Date().toISOString();
    let saved = 0;

    for (const [weekId, docs] of byWeek) {
        // Parse week metadata from the weekId
        const [yearStr, weekStr] = weekId.split('-W');
        const year = parseInt(yearStr, 10);
        const week = parseInt(weekStr, 10);

        // Aggregate summary
        const summaryAcc = emptySummaryAcc();
        const byMatchmakingType: Record<string, number> = {};
        const byFormat: Record<string, number> = {};
        const byMode: Record<string, number> = {};
        const bySetId: Record<string, number> = {};
        const otpOtdMap = new Map<string, OtpOtdAcc>();
        const colorPairMap = new Map<string, ColorPairAcc>();
        const archetypeMap = new Map<string, ArchetypeAcc>();

        for (const day of docs) {
            mergeSummary(summaryAcc, day);
            mergeRecord(byMatchmakingType, day.byMatchmakingType);
            mergeRecord(byFormat, day.byFormat);
            mergeRecord(byMode, day.byMode);
            mergeRecord(bySetId, day.bySetId);

            for (const e of day.otpOtdByContext) {
                const key = `${e.setId}|${e.matchmakingType}|${e.format}|${e.mode}`;
                const acc = otpOtdMap.get(key);
                if (!acc) {
                    otpOtdMap.set(key, accFromOtpOtd(e));
                } else {
                    mergeIntoOtpOtd(acc, e);
                }
            }
            for (const e of day.otpOtdByColorPair) {
                const key = `${e.setId}|${e.matchmakingType}|${e.format}|${e.mode}|${e.colorPair}`;
                const acc = colorPairMap.get(key);
                if (!acc) {
                    colorPairMap.set(key, accFromColorPair(e));
                } else {
                    mergeIntoColorPair(acc, e);
                }
            }
            for (const e of day.archetypeMatchups) {
                const key = `${e.setId}|${e.matchmakingType}|${e.format}|${e.mode}|${e.sideA}|${e.sideB}`;
                const acc = archetypeMap.get(key);
                if (!acc) {
                    archetypeMap.set(key, accFromArchetype(e));
                } else {
                    mergeIntoArchetype(acc, e);
                }
            }
        }

        const doc: IWeeklyGameStatsEntity = {
            weekId,
            weekStart: mondayOf(year, week),
            weekEnd: sundayOf(year, week),
            ...finalizeSummary(summaryAcc),
            byMatchmakingType,
            byFormat,
            byMode,
            bySetId,
            otpOtdByContext: finalizeOtpOtd(otpOtdMap),
            otpOtdByColorPair: finalizeColorPair(colorPairMap),
            archetypeMatchups: finalizeArchetype(archetypeMap),
            computedAt,
        };

        await collection.replaceOne({ weekId }, doc, { upsert: true });

        console.log(
            `  ${weekId} (${doc.weekStart} → ${doc.weekEnd}): ` +
            `${doc.totalGames} games, ${doc.uniquePlayers} players, ` +
            `${doc.otpOtdByContext.length} ctx, ${doc.archetypeMatchups.length} matchups`
        );
        saved++;
    }

    console.log(`  Done. Upserted ${saved} weekly docs.`);
}

// ---------------------------------------------------------------------------
// Set rollup (all-time per setId)
// ---------------------------------------------------------------------------

async function rollupSets(
    db: ReturnType<MongoClient['db']>,
    dailyDocs: IDailyGameStatsEntity[]
): Promise<void> {
    console.log('\n--- Set rollup (all-time per setId) ---');

    // Discover all setIds referenced across the daily docs
    const allSetIds = new Set<string>();
    for (const doc of dailyDocs) {
        for (const setId of Object.keys(doc.bySetId)) {
            allSetIds.add(setId);
        }
    }

    const collection = db.collection<ISetGameStatsEntity>('setGameStats');
    await collection.createIndex({ setId: 1 }, { unique: true });

    const computedAt = new Date().toISOString();
    let saved = 0;

    for (const setId of allSetIds) {
        // Top-level game count comes from bySetId (includes all games, even those without firstPlayerId)
        let totalGames = 0;
        let minDurationMs: number | null = null;
        let maxDurationMs: number | null = null;

        for (const day of dailyDocs) {
            totalGames += day.bySetId[setId] ?? 0;
            if (day.minDurationMs != null) {
                minDurationMs = minDurationMs == null ? day.minDurationMs : Math.min(minDurationMs, day.minDurationMs);
            }
            if (day.maxDurationMs != null) {
                maxDurationMs = maxDurationMs == null ? day.maxDurationMs : Math.max(maxDurationMs, day.maxDurationMs);
            }
        }

        if (totalGames === 0) {
            continue;
        }

        // Everything else is derived from context arrays filtered to this setId
        const otpOtdMap = new Map<string, OtpOtdAcc>();
        const colorPairMap = new Map<string, ColorPairAcc>();
        const archetypeMap = new Map<string, ArchetypeAcc>();

        let totalDraws = 0;
        let firstPlayerWins = 0;
        let firstPlayerGames = 0;
        let closeGames = 0;
        let uniquePlayers = 0;
        let _sumDuration = 0; let _cntDuration = 0;
        let _sumTurn = 0; let _cntTurn = 0;
        let _sumWinnerLore = 0; let _cntLore = 0;
        let _sumLoserLore = 0; let _sumLoreDiff = 0;
        const byMatchmakingType: Record<string, number> = {};
        const byFormat: Record<string, number> = {};
        const byMode: Record<string, number> = {};

        for (const day of dailyDocs) {
            // closeGames and lore fields are global per day, not per-setId.
            // Approximate by scaling by this set's share of total games that day.
            const daySetGames = day.bySetId[setId] ?? 0;
            if (daySetGames === 0) {
                continue;
            }
            const share = day.totalGames > 0 ? daySetGames / day.totalGames : 0;
            closeGames += Math.round((day.closeGames ?? 0) * share);
            const nonDraw = day.totalGames - day.totalDraws;
            if (nonDraw > 0 && share > 0) {
                const setNonDraw = Math.round(nonDraw * share);
                if (day.avgWinnerLore != null) {
                    _sumWinnerLore += day.avgWinnerLore * setNonDraw;
                    _sumLoserLore += (day.avgLoserLore ?? 0) * setNonDraw;
                    _sumLoreDiff += (day.avgLoreDifference ?? 0) * setNonDraw;
                    _cntLore += setNonDraw;
                }
            }

            for (const e of day.otpOtdByContext) {
                if (e.setId !== setId) {
                    continue;
                }
                totalDraws += e.draws;
                firstPlayerWins += e.otpWins;
                firstPlayerGames += e.totalGames - e.draws;
                uniquePlayers += e.uniquePlayers; // upper bound per context

                if (e.avgDurationMs != null) {
                    _sumDuration += e.avgDurationMs * e.totalGames;
                    _cntDuration += e.totalGames;
                }
                if (e.avgTurnNumber != null) {
                    _sumTurn += e.avgTurnNumber * e.totalGames;
                    _cntTurn += e.totalGames;
                }

                byMatchmakingType[e.matchmakingType] = (byMatchmakingType[e.matchmakingType] ?? 0) + e.totalGames;
                byFormat[e.format] = (byFormat[e.format] ?? 0) + e.totalGames;
                byMode[e.mode] = (byMode[e.mode] ?? 0) + e.totalGames;

                const key = `${e.matchmakingType}|${e.format}|${e.mode}`;
                const acc = otpOtdMap.get(key);
                if (!acc) {
                    otpOtdMap.set(key, accFromOtpOtd(e));
                } else {
                    mergeIntoOtpOtd(acc, e);
                }
            }

            for (const e of day.otpOtdByColorPair) {
                if (e.setId !== setId) {
                    continue;
                }
                const key = `${e.matchmakingType}|${e.format}|${e.mode}|${e.colorPair}`;
                const acc = colorPairMap.get(key);
                if (!acc) {
                    colorPairMap.set(key, accFromColorPair(e));
                } else {
                    mergeIntoColorPair(acc, e);
                }
            }

            for (const e of day.archetypeMatchups) {
                if (e.setId !== setId) {
                    continue;
                }
                const key = `${e.matchmakingType}|${e.format}|${e.mode}|${e.sideA}|${e.sideB}`;
                const acc = archetypeMap.get(key);
                if (!acc) {
                    archetypeMap.set(key, accFromArchetype(e));
                } else {
                    mergeIntoArchetype(acc, e);
                }
            }
        }

        const doc: ISetGameStatsEntity = {
            setId,
            totalGames,
            uniquePlayers,
            totalDraws,
            firstPlayerWins,
            firstPlayerGames,
            closeGames,
            minDurationMs,
            maxDurationMs,
            avgDurationMs: _cntDuration > 0 ? round2(_sumDuration / _cntDuration) : null,
            avgTurnNumber: _cntTurn > 0 ? round2(_sumTurn / _cntTurn) : null,
            avgWinnerLore: _cntLore > 0 ? round2(_sumWinnerLore / _cntLore) : null,
            avgLoserLore: _cntLore > 0 ? round2(_sumLoserLore / _cntLore) : null,
            avgLoreDifference: _cntLore > 0 ? round2(_sumLoreDiff / _cntLore) : null,
            byMatchmakingType,
            byFormat,
            byMode,
            otpOtdByContext: finalizeOtpOtd(otpOtdMap),
            otpOtdByColorPair: finalizeColorPair(colorPairMap),
            archetypeMatchups: finalizeArchetype(archetypeMap),
            computedAt,
        };

        await collection.replaceOne({ setId }, doc, { upsert: true });

        console.log(
            `  ${setId}: ${doc.totalGames} games, ${doc.uniquePlayers} players, ` +
            `${doc.otpOtdByContext.length} ctx, ${doc.archetypeMatchups.length} matchups`
        );
        saved++;
    }

    console.log(`  Done. Upserted ${saved} set docs.`);
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
    const { mode, from, to } = parseArgs();

    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    const db = client.db(MONGODB_DATABASE_NAME);

    // Build filter for daily docs
    const filter: Record<string, unknown> = {};
    if (from || to) {
        const dateFilter: Record<string, string> = {};
        if (from) {
            dateFilter.$gte = from;
        }
        if (to) {
            dateFilter.$lte = to;
        }
        filter.date = dateFilter;
    }

    console.log(
        `Reading dailyGameStats${from || to ? ` (${from ?? '*'} → ${to ?? '*'})` : ' (all)'} …`
    );
    const dailyDocs = await db
        .collection<IDailyGameStatsEntity>('dailyGameStats')
        .find(filter)
        .sort({ date: 1 })
        .toArray();

    console.log(`  ${dailyDocs.length} daily doc(s) loaded.`);

    if (dailyDocs.length === 0) {
        console.log('Nothing to roll up. Exiting.');
        await client.close();
        return;
    }

    if (mode === 'weekly' || mode === 'all') {
        await rollupWeekly(db, dailyDocs);
    }
    if (mode === 'sets' || mode === 'all') {
        await rollupSets(db, dailyDocs);
    }

    console.log('\nAll done.');
    await client.close();
}

main().catch((err) => {
    console.error('Fatal error:', err);
    process.exit(1);
});
