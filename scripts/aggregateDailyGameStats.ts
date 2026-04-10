import * as dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import process from 'process';
import type { IDailyGameStatsEntity, IOtpOtdContextStats, IArchetypeMatchupStats } from '../server/services/MongoDBInterfaces';
import { MONGODB_DATABASE_NAME } from '../server/services/MongoDBService';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';
if (!MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is required.');
}

// ---------------------------------------------------------------------------
// CLI argument parsing
// ---------------------------------------------------------------------------

function parseArgs(): { dates: string[] } {
    const args = process.argv.slice(2);
    let from: string | null = null;
    let to: string | null = null;
    let singleDate: string | null = null;

    for (let i = 0; i < args.length; i++) {
        if (args[i] === '--date' && args[i + 1]) {
            singleDate = args[++i];
        } else if (args[i] === '--from' && args[i + 1]) {
            from = args[++i];
        } else if (args[i] === '--to' && args[i + 1]) {
            to = args[++i];
        }
    }

    if (singleDate) {
        return { dates: [singleDate] };
    }

    if (from && to) {
        return { dates: generateDateRange(from, to) };
    }

    // Default: yesterday (UTC)
    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    return { dates: [formatDateUTC(yesterday)] };
}

function formatDateUTC(d: Date): string {
    return d.toISOString().slice(0, 10);
}

function generateDateRange(from: string, to: string): string[] {
    const dates: string[] = [];
    const current = new Date(`${from}T00:00:00.000Z`);
    const end = new Date(`${to}T00:00:00.000Z`);
    while (current <= end) {
        dates.push(formatDateUTC(current));
        current.setUTCDate(current.getUTCDate() + 1);
    }
    return dates;
}

// ---------------------------------------------------------------------------
// Aggregation helpers
// ---------------------------------------------------------------------------

function facetResultToRecord(arr: { _id: string | number; count: number }[]): Record<string, number> {
    const result: Record<string, number> = {};
    for (const item of arr) {
        result[String(item._id)] = item.count;
    }
    return result;
}

// ---------------------------------------------------------------------------
// Main aggregation pipeline
// ---------------------------------------------------------------------------

// Aggregation result shapes for typed mapping
interface OtpOtdAggResult {
    _id: { matchmakingType: string; format: string; mode: string; setId: string };
    totalGames: number;
    otpWins: number;
    otdWins: number;
    draws: number;
    avgDurationMs: number | null;
    avgTurnNumber: number | null;
    uniquePlayers: number;
    totalMatches: number;
}

interface Bo3MatchAggResult {
    _id: { matchmakingType: string; format: string; mode: string; setId: string };
    totalMatches: number;
    matchOtpWins: number;
    matchOtdWins: number;
    matchDraws: number;
}

interface ArchetypeAggResult {
    _id: { matchmakingType: string; format: string; mode: string; setId: string; sideA: string; sideB: string };
    games: number;
    sideAWins: number;
    sideBWins: number;
    draws: number;
}

// MongoDB expression: sort an ink_colors array alphabetically and join with "/"
const sortedColorsExpr = (colorsField: unknown) => ({
    $reduce: {
        input: { $sortArray: { input: { $ifNull: [colorsField, []] }, sortBy: 1 } },
        initialValue: '',
        in: { $cond: [{ $eq: ['$$value', ''] }, '$$this', { $concat: ['$$value', '/', '$$this'] }] }
    }
});

async function aggregateDay(db: ReturnType<MongoClient['db']>, date: string): Promise<IDailyGameStatsEntity> {
    const dayStart = `${date}T00:00:00.000Z`;
    const dayEnd = `${date}T23:59:59.999Z`;

    const collection = db.collection('gameRecords');

    const [result] = await collection.aggregate([
        // ---- Stage 1: filter to target day ----
        {
            $match: {
                endedAt: { $gte: dayStart, $lte: dayEnd }
            }
        },

        // ---- Stage 2–3: lookup both players' decks for ink colors ----
        {
            $lookup: {
                from: 'decks',
                localField: 'player1DeckId',
                foreignField: 'id',
                pipeline: [{ $project: { _id: 0, 'deck.ink_colors': 1 } }],
                as: '_p1Deck'
            }
        },
        {
            $lookup: {
                from: 'decks',
                localField: 'player2DeckId',
                foreignField: 'id',
                pipeline: [{ $project: { _id: 0, 'deck.ink_colors': 1 } }],
                as: '_p2Deck'
            }
        },

        // ---- Stage 4: compute archetype labels + consistent matchup ordering ----
        {
            $addFields: {
                _p1Colors: sortedColorsExpr({ $arrayElemAt: ['$_p1Deck.deck.ink_colors', 0] }),
                _p2Colors: sortedColorsExpr({ $arrayElemAt: ['$_p2Deck.deck.ink_colors', 0] }),
            }
        },
        {
            $addFields: {
                // Alphabetically ordered sides so "amber/steel vs amethyst/steel" is always the same key
                _sideA: { $cond: [{ $lte: ['$_p1Colors', '$_p2Colors'] }, '$_p1Colors', '$_p2Colors'] },
                _sideB: { $cond: [{ $lte: ['$_p1Colors', '$_p2Colors'] }, '$_p2Colors', '$_p1Colors'] },
                _sideAPlayerId: { $cond: [{ $lte: ['$_p1Colors', '$_p2Colors'] }, '$player1Id', '$player2Id'] },
            }
        },

        // ---- Stage 5: facet — all stats computed in parallel ----
        {
            $facet: {

                // --- Core counters ---
                summary: [
                    {
                        $group: {
                            _id: null,
                            totalGames: { $sum: 1 },
                            avgDurationMs: { $avg: '$durationMs' },
                            minDurationMs: { $min: '$durationMs' },
                            maxDurationMs: { $max: '$durationMs' },
                            avgTurnNumber: { $avg: '$turnNumber' },
                            totalDraws: {
                                $sum: { $cond: [{ $eq: ['$winnerId', 'draw'] }, 1, 0] }
                            },
                            firstPlayerWins: {
                                $sum: {
                                    $cond: [
                                        {
                                            $and: [
                                                { $ne: [{ $ifNull: ['$firstPlayerId', null] }, null] },
                                                { $eq: ['$winnerId', '$firstPlayerId'] }
                                            ]
                                        },
                                        1, 0
                                    ]
                                }
                            },
                            firstPlayerGames: {
                                $sum: {
                                    $cond: [
                                        { $ne: [{ $ifNull: ['$firstPlayerId', null] }, null] },
                                        1, 0
                                    ]
                                }
                            }
                        }
                    }
                ],

                // --- Unique players ---
                uniquePlayers: [
                    { $project: { players: ['$player1Id', '$player2Id'] } },
                    { $unwind: '$players' },
                    { $group: { _id: null, unique: { $addToSet: '$players' } } },
                    { $project: { count: { $size: '$unique' } } }
                ],

                byMatchmakingType: [
                    { $group: { _id: { $ifNull: ['$matchmakingType', 'Unknown'] }, count: { $sum: 1 } } }
                ],
                byFormat: [
                    { $group: { _id: '$gameFormat', count: { $sum: 1 } } }
                ],
                byMode: [
                    { $group: { _id: '$gamesToWinMode', count: { $sum: 1 } } }
                ],
                byEndReason: [
                    { $group: { _id: { $ifNull: ['$endedReason', 'unknown'] }, count: { $sum: 1 } } }
                ],
                bySetId: [
                    { $group: { _id: '$setId', count: { $sum: 1 } } }
                ],
                byHour: [
                    { $addFields: { _endedDate: { $dateFromString: { dateString: '$endedAt' } } } },
                    { $group: { _id: { $hour: '$_endedDate' }, count: { $sum: 1 } } }
                ],

                // --- Lore analysis (non-draw) ---
                loreAnalysis: [
                    { $match: { winnerId: { $ne: 'draw' } } },
                    {
                        $project: {
                            winnerLore: { $cond: [{ $eq: ['$winnerId', '$player1Id'] }, '$player1Lore', '$player2Lore'] },
                            loserLore: { $cond: [{ $eq: ['$winnerId', '$player1Id'] }, '$player2Lore', '$player1Lore'] },
                            loreDiff: { $abs: { $subtract: ['$player1Lore', '$player2Lore'] } }
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            avgWinnerLore: { $avg: '$winnerLore' },
                            avgLoserLore: { $avg: '$loserLore' },
                            avgLoreDifference: { $avg: '$loreDiff' },
                            closeGames: { $sum: { $cond: [{ $lte: ['$loreDiff', 5] }, 1, 0] } }
                        }
                    }
                ],

                // --- Q1: OTP / OTD wins per (matchmakingType × format × mode × setId) ---
                otpOtdByContext: [
                    { $match: { firstPlayerId: { $exists: true, $ne: null } } },
                    {
                        $group: {
                            _id: {
                                matchmakingType: { $ifNull: ['$matchmakingType', 'Unknown'] },
                                format: '$gameFormat',
                                mode: '$gamesToWinMode',
                                setId: '$setId'
                            },
                            totalGames: { $sum: 1 },
                            otpWins: {
                                $sum: { $cond: [{ $eq: ['$winnerId', '$firstPlayerId'] }, 1, 0] }
                            },
                            otdWins: {
                                $sum: {
                                    $cond: [
                                        { $and: [{ $ne: ['$winnerId', 'draw'] }, { $ne: ['$winnerId', '$firstPlayerId'] }] },
                                        1, 0
                                    ]
                                }
                            },
                            draws: {
                                $sum: { $cond: [{ $eq: ['$winnerId', 'draw'] }, 1, 0] }
                            },
                            _avgDurationMs: { $avg: '$durationMs' },
                            _avgTurnNumber: { $avg: '$turnNumber' },
                            _p1Set: { $addToSet: '$player1Id' },
                            _p2Set: { $addToSet: '$player2Id' },
                            _matchIds: { $addToSet: '$matchId' },
                        }
                    },
                    {
                        $addFields: {
                            avgDurationMs: { $round: [{ $ifNull: ['$_avgDurationMs', null] }, 2] },
                            avgTurnNumber: { $round: [{ $ifNull: ['$_avgTurnNumber', null] }, 2] },
                            uniquePlayers: { $size: { $setUnion: ['$_p1Set', '$_p2Set'] } },
                            totalMatches: { $size: '$_matchIds' },
                        }
                    },
                    {
                        $project: {
                            totalGames: 1, otpWins: 1, otdWins: 1, draws: 1,
                            avgDurationMs: 1, avgTurnNumber: 1, uniquePlayers: 1, totalMatches: 1,
                        }
                    }
                ],

                // --- Q1b: Bo3 match-level OTP/OTD (who went first in game 1 of each set) ---
                bo3MatchOtpOtd: [
                    { $match: { gamesToWinMode: 'bestOfThree' } },
                    {
                        $group: {
                            _id: '$matchId',
                            matchmakingType: { $first: { $ifNull: ['$matchmakingType', 'Unknown'] } },
                            format: { $first: '$gameFormat' },
                            mode: { $first: '$gamesToWinMode' },
                            setId: { $first: '$setId' },
                            _gameData: { $push: { seq: '$sequenceNumber', fp: '$firstPlayerId', winner: '$winnerId' } },
                        }
                    },
                    {
                        $addFields: {
                            _game1fp: {
                                $let: {
                                    vars: {
                                        g1: { $arrayElemAt: [
                                            { $filter: { input: '$_gameData', as: 'g', cond: { $eq: ['$$g.seq', 1] } } },
                                            0
                                        ] }
                                    },
                                    in: '$$g1.fp'
                                }
                            },
                            _winners: { $map: { input: '$_gameData', as: 'g', in: '$$g.winner' } },
                        }
                    },
                    {
                        $addFields: {
                            _matchWinner: {
                                $let: {
                                    vars: {
                                        top: { $arrayElemAt: [
                                            { $filter: {
                                                input: {
                                                    $map: {
                                                        input: { $setUnion: ['$_winners', []] },
                                                        as: 'pid',
                                                        in: {
                                                            pid: '$$pid',
                                                            wins: { $size: { $filter: { input: '$_winners', as: 'w', cond: { $eq: ['$$w', '$$pid'] } } } }
                                                        }
                                                    }
                                                },
                                                as: 'wc',
                                                cond: { $gte: ['$$wc.wins', 2] }
                                            } },
                                            0
                                        ] }
                                    },
                                    in: { $ifNull: ['$$top.pid', 'draw'] }
                                }
                            }
                        }
                    },
                    { $match: { _game1fp: { $ne: null } } },
                    {
                        $group: {
                            _id: {
                                matchmakingType: '$matchmakingType',
                                format: '$format',
                                mode: '$mode',
                                setId: '$setId',
                            },
                            totalMatches: { $sum: 1 },
                            matchOtpWins: { $sum: { $cond: [{ $eq: ['$_matchWinner', '$_game1fp'] }, 1, 0] } },
                            matchOtdWins: {
                                $sum: {
                                    $cond: [
                                        { $and: [{ $ne: ['$_matchWinner', 'draw'] }, { $ne: ['$_matchWinner', '$_game1fp'] }] },
                                        1, 0
                                    ]
                                }
                            },
                            matchDraws: { $sum: { $cond: [{ $eq: ['$_matchWinner', 'draw'] }, 1, 0] } },
                        }
                    }
                ],

                // --- Q2: Archetype matchups per (matchmakingType × format × mode × setId) ---
                archetypeMatchups: [
                    { $match: { _sideA: { $ne: '' }, _sideB: { $ne: '' } } },
                    {
                        $group: {
                            _id: {
                                matchmakingType: { $ifNull: ['$matchmakingType', 'Unknown'] },
                                format: '$gameFormat',
                                mode: '$gamesToWinMode',
                                setId: '$setId',
                                sideA: '$_sideA',
                                sideB: '$_sideB'
                            },
                            games: { $sum: 1 },
                            sideAWins: {
                                $sum: { $cond: [{ $eq: ['$winnerId', '$_sideAPlayerId'] }, 1, 0] }
                            },
                            sideBWins: {
                                $sum: {
                                    $cond: [
                                        { $and: [{ $ne: ['$winnerId', 'draw'] }, { $ne: ['$winnerId', '$_sideAPlayerId'] }] },
                                        1, 0
                                    ]
                                }
                            },
                            draws: {
                                $sum: { $cond: [{ $eq: ['$winnerId', 'draw'] }, 1, 0] }
                            }
                        }
                    }
                ],
            }
        }
    ]).toArray();

    // --- Extract & shape results ---

    const summary = result.summary[0] ?? {
        totalGames: 0, avgDurationMs: null, minDurationMs: null, maxDurationMs: null,
        avgTurnNumber: null, totalDraws: 0, firstPlayerWins: 0, firstPlayerGames: 0
    };
    const uniquePlayerCount = result.uniquePlayers[0]?.count ?? 0;
    const lore = result.loreAnalysis[0] ?? {
        avgWinnerLore: null, avgLoserLore: null, avgLoreDifference: null, closeGames: 0
    };

    const round2 = (n: number | null): number | null =>
        (n != null ? Math.round(n * 100) / 100 : null);

    // Build a lookup for Bo3 match-level OTP/OTD
    const bo3MatchMap = new Map<string, Bo3MatchAggResult>();
    for (const r of (result.bo3MatchOtpOtd ?? []) as Bo3MatchAggResult[]) {
        bo3MatchMap.set(`${r._id.matchmakingType}|${r._id.format}|${r._id.mode}|${r._id.setId}`, r);
    }

    const otpOtdByContext: IOtpOtdContextStats[] = (result.otpOtdByContext ?? []).map((r: OtpOtdAggResult) => {
        const key = `${r._id.matchmakingType}|${r._id.format}|${r._id.mode}|${r._id.setId}`;
        const bo3 = bo3MatchMap.get(key);

        return {
            matchmakingType: r._id.matchmakingType,
            format: r._id.format,
            mode: r._id.mode,
            setId: r._id.setId,
            uniquePlayers: r.uniquePlayers,
            avgDurationMs: r.avgDurationMs,
            avgTurnNumber: r.avgTurnNumber,
            totalGames: r.totalGames,
            otpWins: r.otpWins,
            otdWins: r.otdWins,
            draws: r.draws,
            totalMatches: r.totalMatches,
            // Bo3: use match-level stats; Bo1: match === game
            matchOtpWins: bo3 ? bo3.matchOtpWins : r.otpWins,
            matchOtdWins: bo3 ? bo3.matchOtdWins : r.otdWins,
            matchDraws: bo3 ? bo3.matchDraws : r.draws,
        };
    });

    const archetypeMatchups: IArchetypeMatchupStats[] = (result.archetypeMatchups ?? []).map((r: ArchetypeAggResult) => ({
        matchmakingType: r._id.matchmakingType,
        format: r._id.format,
        mode: r._id.mode,
        setId: r._id.setId,
        sideA: r._id.sideA,
        sideB: r._id.sideB,
        games: r.games,
        sideAWins: r.sideAWins,
        sideBWins: r.sideBWins,
        draws: r.draws,
    }));

    return {
        date,
        totalGames: summary.totalGames,
        uniquePlayers: uniquePlayerCount,

        byMatchmakingType: facetResultToRecord(result.byMatchmakingType),
        byFormat: facetResultToRecord(result.byFormat),
        byMode: facetResultToRecord(result.byMode),
        byEndReason: facetResultToRecord(result.byEndReason),
        bySetId: facetResultToRecord(result.bySetId),
        byHour: facetResultToRecord(result.byHour),

        avgDurationMs: round2(summary.avgDurationMs),
        minDurationMs: summary.minDurationMs ?? null,
        maxDurationMs: summary.maxDurationMs ?? null,

        avgTurnNumber: round2(summary.avgTurnNumber),

        firstPlayerWins: summary.firstPlayerWins,
        firstPlayerGames: summary.firstPlayerGames,

        totalDraws: summary.totalDraws,

        avgWinnerLore: round2(lore.avgWinnerLore),
        avgLoserLore: round2(lore.avgLoserLore),
        avgLoreDifference: round2(lore.avgLoreDifference),
        closeGames: lore.closeGames,

        otpOtdByContext,
        archetypeMatchups,

        computedAt: new Date().toISOString(),
    };
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
    const { dates } = parseArgs();

    console.log(`Aggregating daily game stats for ${dates.length} day(s): ${dates[0]}${dates.length > 1 ? ` → ${dates[dates.length - 1]}` : ''}`);

    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    const db = client.db(MONGODB_DATABASE_NAME);

    // Ensure index exists (idempotent)
    await db.collection('dailyGameStats').createIndex({ date: 1 }, { unique: true });

    let saved = 0;
    let skipped = 0;

    for (const date of dates) {
        const stats = await aggregateDay(db, date);

        if (stats.totalGames === 0) {
            console.log(`  ${date}: no games — skipping`);
            skipped++;
            continue;
        }

        await db.collection('dailyGameStats').replaceOne(
            { date },
            stats,
            { upsert: true }
        );

        const fpWinPct = stats.firstPlayerGames > 0
            ? ((stats.firstPlayerWins / stats.firstPlayerGames) * 100).toFixed(1)
            : 'N/A';

        console.log([
            `  ${date}:`,
            `${stats.totalGames} games,`,
            `${stats.uniquePlayers} players,`,
            `draws ${stats.totalDraws},`,
            `FP win% ${fpWinPct},`,
            `avg turns ${stats.avgTurnNumber ?? 'N/A'},`,
            `avg duration ${stats.avgDurationMs != null ? `${(stats.avgDurationMs / 1000).toFixed(0)}s` : 'N/A'},`,
            `avg lore diff ${stats.avgLoreDifference ?? 'N/A'},`,
            `${stats.otpOtdByContext.length} context(s),`,
            `${stats.archetypeMatchups.length} matchup(s)`,
        ].join(' '));

        saved++;
    }

    console.log(`\nDone. Saved ${saved} day(s), skipped ${skipped} empty day(s).`);

    await client.close();
}

main().catch((err) => {
    console.error('Fatal error:', err);
    process.exit(1);
});
