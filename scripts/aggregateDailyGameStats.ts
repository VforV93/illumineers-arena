import * as dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import process from 'process';
import type { IDailyGameStatsEntity, IOtpOtdContextStats, IOtpOtdColorPairStats, IArchetypeMatchupStats } from '../server/services/MongoDBInterfaces';
import { MONGODB_DATABASE_NAME, COLLECTION_NAMES } from '../server/services/MongoDBService';
import type { GamesToWinMode, LorcanaGameFormat, MatchmakingType } from '../server/LorcanaGameFormat';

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
    _id: { matchmakingType: MatchmakingType; format: LorcanaGameFormat; mode: GamesToWinMode; setId: string };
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
    _id: { matchmakingType: MatchmakingType; format: LorcanaGameFormat; mode: GamesToWinMode; setId: string };
    totalMatches: number;
    matchOtpWins: number;
    matchOtdWins: number;
    matchDraws: number;
}

interface ArchetypeAggResult {
    _id: { matchmakingType: MatchmakingType; format: LorcanaGameFormat; mode: GamesToWinMode; setId: string; sideA: string; sideB: string };
    games: number;
    totalSideAWins: number;
    totalSideBWins: number;
    totalDraws: number;
    otpSideAWins: number;
    otpSideBWins: number;
    otpDraws: number;
    otdSideAWins: number;
    otdSideBWins: number;
    otdDraws: number;
    avgDurationMs: number | null;
    avgTurnNumber: number | null;
    uniquePlayers: number;
    totalMatches: number;
}

interface Bo3ArchetypeAggResult {
    _id: { matchmakingType: MatchmakingType; format: LorcanaGameFormat; mode: GamesToWinMode; setId: string; sideA: string; sideB: string };
    totalMatches: number;
    matchTotalSideAWins: number;
    matchTotalSideBWins: number;
    matchTotalDraws: number;
    matchOtpSideAWins: number;
    matchOtpSideBWins: number;
    matchOtpDraws: number;
    matchOtdSideAWins: number;
    matchOtdSideBWins: number;
    matchOtdDraws: number;
}

interface ColorPairOtpOtdAggResult {
    _id: { matchmakingType: MatchmakingType; format: LorcanaGameFormat; mode: GamesToWinMode; setId: string; colorPair: string };
    totalGames: number;
    totalWins: number;
    totalLosses: number;
    totalDraws: number;
    otpWins: number;
    otpLosses: number;
    otpDraws: number;
    otdWins: number;
    otdLosses: number;
    otdDraws: number;
    avgDurationMs: number | null;
    avgTurnNumber: number | null;
    uniquePlayers: number;
    totalMatches: number;
}

interface Bo3ColorPairOtpOtdAggResult {
    _id: { matchmakingType: MatchmakingType; format: LorcanaGameFormat; mode: GamesToWinMode; setId: string; colorPair: string };
    totalMatches: number;
    matchTotalWins: number;
    matchTotalLosses: number;
    matchTotalDraws: number;
    matchOtpWins: number;
    matchOtpLosses: number;
    matchOtpDraws: number;
    matchOtdWins: number;
    matchOtdLosses: number;
    matchOtdDraws: number;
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

    const collection = db.collection(COLLECTION_NAMES.GAME_RECORDS);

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
                from: COLLECTION_NAMES.DECKS,
                localField: 'player1DeckId',
                foreignField: 'id',
                pipeline: [{ $project: { _id: 0, 'deck.ink_colors': 1 } }],
                as: '_p1Deck'
            }
        },
        {
            $lookup: {
                from: COLLECTION_NAMES.DECKS,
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
                durationBySetId: [
                    { $group: { _id: '$setId', minDurationMs: { $min: '$durationMs' }, maxDurationMs: { $max: '$durationMs' } } }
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
                            _concedingPlayerId: { $max: '$bo3SetEndResult.concedingPlayerId' },
                            _timeoutPlayerId: { $max: '$bo3SetEndResult.timeoutPlayerId' },
                            _player1Id: { $first: '$player1Id' },
                            _player2Id: { $first: '$player2Id' },
                        }
                    },
                    {
                        $addFields: {
                            _forfeitingPlayerId: {
                                $cond: {
                                    if: { $or: [
                                        { $ne: [{ $ifNull: ['$_concedingPlayerId', null] }, null] },
                                        { $ne: [{ $ifNull: ['$_timeoutPlayerId', null] }, null] },
                                    ] },
                                    then: { $ifNull: ['$_concedingPlayerId', '$_timeoutPlayerId'] },
                                    else: null
                                }
                            }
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
                    {
                        // Override _matchWinner when a forfeiting player is known.
                        // Uses player1Id/player2Id so this works even when the forfeiting
                        // player won all stored games (e.g. P1 wins G1 then concedes match).
                        $addFields: {
                            _matchWinner: {
                                $cond: {
                                    if: { $ne: [{ $ifNull: ['$_forfeitingPlayerId', null] }, null] },
                                    then: {
                                        $cond: {
                                            if: { $eq: ['$_forfeitingPlayerId', '$_player1Id'] },
                                            then: '$_player2Id',
                                            else: '$_player1Id',
                                        }
                                    },
                                    else: '$_matchWinner'
                                }
                            }
                        }
                    },
                    { $match: { _game1fp: { $ne: null } } },
                    { $match: { _matchWinner: { $ne: 'draw' } } },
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

                // --- Q1c: OTP / OTD per color pair (unwind each game into two player-perspective rows) ---
                otpOtdByColorPair: [
                    { $match: { firstPlayerId: { $exists: true, $ne: null } } },
                    {
                        $addFields: {
                            _entries: [
                                { colorPair: '$_p1Colors', playerId: '$player1Id' },
                                { colorPair: '$_p2Colors', playerId: '$player2Id' },
                            ]
                        }
                    },
                    { $unwind: '$_entries' },
                    { $match: { '_entries.colorPair': { $ne: '' } } },
                    {
                        $group: {
                            _id: {
                                matchmakingType: { $ifNull: ['$matchmakingType', 'Unknown'] },
                                format: '$gameFormat',
                                mode: '$gamesToWinMode',
                                setId: '$setId',
                                colorPair: '$_entries.colorPair',
                            },
                            totalGames: { $sum: 1 },
                            // Total W/L/D from this color pair's perspective
                            totalWins: { $sum: { $cond: [{ $eq: ['$winnerId', '$_entries.playerId'] }, 1, 0] } },
                            totalLosses: {
                                $sum: {
                                    $cond: [
                                        { $and: [{ $ne: ['$winnerId', '$_entries.playerId'] }, { $ne: ['$winnerId', 'draw'] }] },
                                        1, 0
                                    ]
                                }
                            },
                            totalDraws: { $sum: { $cond: [{ $eq: ['$winnerId', 'draw'] }, 1, 0] } },
                            // OTP (went first) W/L/D
                            otpWins: {
                                $sum: {
                                    $cond: [
                                        { $and: [
                                            { $eq: ['$_entries.playerId', '$firstPlayerId'] },
                                            { $eq: ['$winnerId', '$_entries.playerId'] },
                                        ] },
                                        1, 0
                                    ]
                                }
                            },
                            otpLosses: {
                                $sum: {
                                    $cond: [
                                        { $and: [
                                            { $eq: ['$_entries.playerId', '$firstPlayerId'] },
                                            { $ne: ['$winnerId', '$_entries.playerId'] },
                                            { $ne: ['$winnerId', 'draw'] },
                                        ] },
                                        1, 0
                                    ]
                                }
                            },
                            otpDraws: {
                                $sum: {
                                    $cond: [
                                        { $and: [
                                            { $eq: ['$_entries.playerId', '$firstPlayerId'] },
                                            { $eq: ['$winnerId', 'draw'] },
                                        ] },
                                        1, 0
                                    ]
                                }
                            },
                            // OTD (went second) W/L/D
                            otdWins: {
                                $sum: {
                                    $cond: [
                                        { $and: [
                                            { $ne: ['$_entries.playerId', '$firstPlayerId'] },
                                            { $eq: ['$winnerId', '$_entries.playerId'] },
                                        ] },
                                        1, 0
                                    ]
                                }
                            },
                            otdLosses: {
                                $sum: {
                                    $cond: [
                                        { $and: [
                                            { $ne: ['$_entries.playerId', '$firstPlayerId'] },
                                            { $ne: ['$winnerId', '$_entries.playerId'] },
                                            { $ne: ['$winnerId', 'draw'] },
                                        ] },
                                        1, 0
                                    ]
                                }
                            },
                            otdDraws: {
                                $sum: {
                                    $cond: [
                                        { $and: [
                                            { $ne: ['$_entries.playerId', '$firstPlayerId'] },
                                            { $eq: ['$winnerId', 'draw'] },
                                        ] },
                                        1, 0
                                    ]
                                }
                            },
                            _avgDurationMs: { $avg: '$durationMs' },
                            _avgTurnNumber: { $avg: '$turnNumber' },
                            _playerSet: { $addToSet: '$_entries.playerId' },
                            _matchIds: { $addToSet: '$matchId' },
                        }
                    },
                    {
                        $addFields: {
                            avgDurationMs: { $round: [{ $ifNull: ['$_avgDurationMs', null] }, 2] },
                            avgTurnNumber: { $round: [{ $ifNull: ['$_avgTurnNumber', null] }, 2] },
                            uniquePlayers: { $size: '$_playerSet' },
                            totalMatches: { $size: '$_matchIds' },
                        }
                    },
                    {
                        $project: {
                            totalGames: 1,
                            totalWins: 1, totalLosses: 1, totalDraws: 1,
                            otpWins: 1, otpLosses: 1, otpDraws: 1,
                            otdWins: 1, otdLosses: 1, otdDraws: 1,
                            avgDurationMs: 1, avgTurnNumber: 1, uniquePlayers: 1, totalMatches: 1,
                        }
                    }
                ],

                // --- Q1d: Bo3 match-level OTP/OTD per color pair ---
                bo3OtpOtdByColorPair: [
                    { $match: { gamesToWinMode: 'bestOfThree' } },
                    {
                        $group: {
                            _id: '$matchId',
                            matchmakingType: { $first: { $ifNull: ['$matchmakingType', 'Unknown'] } },
                            format: { $first: '$gameFormat' },
                            mode: { $first: '$gamesToWinMode' },
                            setId: { $first: '$setId' },
                            p1Id: { $first: '$player1Id' },
                            p2Id: { $first: '$player2Id' },
                            p1Colors: { $first: '$_p1Colors' },
                            p2Colors: { $first: '$_p2Colors' },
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
                        $addFields: {
                            _entries: [
                                { colorPair: '$p1Colors', playerId: '$p1Id' },
                                { colorPair: '$p2Colors', playerId: '$p2Id' },
                            ]
                        }
                    },
                    { $unwind: '$_entries' },
                    { $match: { '_entries.colorPair': { $ne: '' } } },
                    {
                        $group: {
                            _id: {
                                matchmakingType: '$matchmakingType',
                                format: '$format',
                                mode: '$mode',
                                setId: '$setId',
                                colorPair: '$_entries.colorPair',
                            },
                            totalMatches: { $sum: 1 },
                            // Total match W/L/D
                            matchTotalWins: { $sum: { $cond: [{ $eq: ['$_matchWinner', '$_entries.playerId'] }, 1, 0] } },
                            matchTotalLosses: {
                                $sum: {
                                    $cond: [
                                        { $and: [{ $ne: ['$_matchWinner', '$_entries.playerId'] }, { $ne: ['$_matchWinner', 'draw'] }] },
                                        1, 0
                                    ]
                                }
                            },
                            matchTotalDraws: { $sum: { $cond: [{ $eq: ['$_matchWinner', 'draw'] }, 1, 0] } },
                            // Match OTP (went first in game 1) W/L/D
                            matchOtpWins: {
                                $sum: {
                                    $cond: [
                                        { $and: [
                                            { $eq: ['$_entries.playerId', '$_game1fp'] },
                                            { $eq: ['$_matchWinner', '$_entries.playerId'] },
                                        ] },
                                        1, 0
                                    ]
                                }
                            },
                            matchOtpLosses: {
                                $sum: {
                                    $cond: [
                                        { $and: [
                                            { $eq: ['$_entries.playerId', '$_game1fp'] },
                                            { $ne: ['$_matchWinner', '$_entries.playerId'] },
                                            { $ne: ['$_matchWinner', 'draw'] },
                                        ] },
                                        1, 0
                                    ]
                                }
                            },
                            matchOtpDraws: {
                                $sum: {
                                    $cond: [
                                        { $and: [
                                            { $eq: ['$_entries.playerId', '$_game1fp'] },
                                            { $eq: ['$_matchWinner', 'draw'] },
                                        ] },
                                        1, 0
                                    ]
                                }
                            },
                            // Match OTD (went second in game 1) W/L/D
                            matchOtdWins: {
                                $sum: {
                                    $cond: [
                                        { $and: [
                                            { $ne: ['$_entries.playerId', '$_game1fp'] },
                                            { $eq: ['$_matchWinner', '$_entries.playerId'] },
                                        ] },
                                        1, 0
                                    ]
                                }
                            },
                            matchOtdLosses: {
                                $sum: {
                                    $cond: [
                                        { $and: [
                                            { $ne: ['$_entries.playerId', '$_game1fp'] },
                                            { $ne: ['$_matchWinner', '$_entries.playerId'] },
                                            { $ne: ['$_matchWinner', 'draw'] },
                                        ] },
                                        1, 0
                                    ]
                                }
                            },
                            matchOtdDraws: {
                                $sum: {
                                    $cond: [
                                        { $and: [
                                            { $ne: ['$_entries.playerId', '$_game1fp'] },
                                            { $eq: ['$_matchWinner', 'draw'] },
                                        ] },
                                        1, 0
                                    ]
                                }
                            },
                            // DEPRECATED backward-compat alias
                            matchDraws: {
                                $sum: { $cond: [{ $eq: ['$_matchWinner', 'draw'] }, 1, 0] }
                            },
                        }
                    }
                ],

                // --- Q2: Archetype matchups per (matchmakingType × format × mode × setId) ---
                archetypeMatchups: [
                    { $match: { _sideA: { $ne: '' }, _sideB: { $ne: '' } } },
                    {
                        $addFields: {
                            _isDraw: { $eq: ['$winnerId', 'draw'] },
                            _sideAWon: { $eq: ['$winnerId', '$_sideAPlayerId'] },
                            _sideBWon: { $and: [
                                { $ne: ['$winnerId', 'draw'] },
                                { $ne: ['$winnerId', '$_sideAPlayerId'] },
                            ] },
                            _sideAFirst: { $and: [
                                { $ne: [{ $ifNull: ['$firstPlayerId', null] }, null] },
                                { $eq: ['$_sideAPlayerId', '$firstPlayerId'] },
                            ] },
                            _sideASecond: { $and: [
                                { $ne: [{ $ifNull: ['$firstPlayerId', null] }, null] },
                                { $ne: ['$_sideAPlayerId', '$firstPlayerId'] },
                            ] },
                        }
                    },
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
                            // total (all games)
                            totalSideAWins: { $sum: { $cond: ['$_sideAWon', 1, 0] } },
                            totalSideBWins: { $sum: { $cond: ['$_sideBWon', 1, 0] } },
                            totalDraws: { $sum: { $cond: ['$_isDraw', 1, 0] } },
                            // otp (sideA went first)
                            otpSideAWins: { $sum: { $cond: [{ $and: ['$_sideAFirst', '$_sideAWon'] }, 1, 0] } },
                            otpSideBWins: { $sum: { $cond: [{ $and: ['$_sideAFirst', '$_sideBWon'] }, 1, 0] } },
                            otpDraws: { $sum: { $cond: [{ $and: ['$_sideAFirst', '$_isDraw'] }, 1, 0] } },
                            // otd (sideA went second)
                            otdSideAWins: { $sum: { $cond: [{ $and: ['$_sideASecond', '$_sideAWon'] }, 1, 0] } },
                            otdSideBWins: { $sum: { $cond: [{ $and: ['$_sideASecond', '$_sideBWon'] }, 1, 0] } },
                            otdDraws: { $sum: { $cond: [{ $and: ['$_sideASecond', '$_isDraw'] }, 1, 0] } },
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
                            games: 1,
                            totalSideAWins: 1, totalSideBWins: 1, totalDraws: 1,
                            otpSideAWins: 1, otpSideBWins: 1, otpDraws: 1,
                            otdSideAWins: 1, otdSideBWins: 1, otdDraws: 1,
                            avgDurationMs: 1, avgTurnNumber: 1, uniquePlayers: 1, totalMatches: 1,
                        }
                    }
                ],

                // --- Q2b: Bo3 match-level archetype matchups ---
                bo3ArchetypeMatchups: [
                    { $match: { gamesToWinMode: 'bestOfThree', _sideA: { $ne: '' }, _sideB: { $ne: '' } } },
                    // Sort so $first: '$firstPlayerId' reliably picks game 1's first player
                    { $sort: { matchId: 1, sequenceNumber: 1 } },
                    {
                        $group: {
                            _id: '$matchId',
                            matchmakingType: { $first: { $ifNull: ['$matchmakingType', 'Unknown'] } },
                            format: { $first: '$gameFormat' },
                            mode: { $first: '$gamesToWinMode' },
                            setId: { $first: '$setId' },
                            sideA: { $first: '$_sideA' },
                            sideB: { $first: '$_sideB' },
                            sideAPlayerId: { $first: '$_sideAPlayerId' },
                            _game1Fp: { $first: '$firstPlayerId' },
                            _gameData: { $push: { winner: '$winnerId' } },
                            _concedingPlayerId: { $max: '$bo3SetEndResult.concedingPlayerId' },
                            _timeoutPlayerId: { $max: '$bo3SetEndResult.timeoutPlayerId' },
                            _player1Id: { $first: '$player1Id' },
                            _player2Id: { $first: '$player2Id' },
                        }
                    },
                    {
                        $addFields: {
                            _forfeitingPlayerId: {
                                $cond: {
                                    if: { $or: [
                                        { $ne: [{ $ifNull: ['$_concedingPlayerId', null] }, null] },
                                        { $ne: [{ $ifNull: ['$_timeoutPlayerId', null] }, null] },
                                    ] },
                                    then: { $ifNull: ['$_concedingPlayerId', '$_timeoutPlayerId'] },
                                    else: null
                                }
                            }
                        }
                    },
                    {
                        $addFields: {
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
                    {
                        // Override _matchWinner when a forfeiting player is known.
                        // Uses player1Id/player2Id so this works even when the forfeiting
                        // player won all stored games (e.g. P1 wins G1 then concedes match).
                        $addFields: {
                            _matchWinner: {
                                $cond: {
                                    if: { $ne: [{ $ifNull: ['$_forfeitingPlayerId', null] }, null] },
                                    then: {
                                        $cond: {
                                            if: { $eq: ['$_forfeitingPlayerId', '$_player1Id'] },
                                            then: '$_player2Id',
                                            else: '$_player1Id',
                                        }
                                    },
                                    else: '$_matchWinner'
                                }
                            }
                        }
                    },
                    { $match: { _matchWinner: { $ne: 'draw' } } },
                    {
                        $addFields: {
                            _sideAWonMatch: { $eq: ['$_matchWinner', '$sideAPlayerId'] },
                            _sideBWonMatch: { $and: [
                                { $ne: ['$_matchWinner', 'draw'] },
                                { $ne: ['$_matchWinner', '$sideAPlayerId'] },
                            ] },
                            _matchDraw: { $eq: ['$_matchWinner', 'draw'] },
                            _matchSideAFirst: { $and: [
                                { $ne: [{ $ifNull: ['$_game1Fp', null] }, null] },
                                { $eq: ['$sideAPlayerId', '$_game1Fp'] },
                            ] },
                            _matchSideASecond: { $and: [
                                { $ne: [{ $ifNull: ['$_game1Fp', null] }, null] },
                                { $ne: ['$sideAPlayerId', '$_game1Fp'] },
                            ] },
                        }
                    },
                    {
                        $group: {
                            _id: {
                                matchmakingType: '$matchmakingType',
                                format: '$format',
                                mode: '$mode',
                                setId: '$setId',
                                sideA: '$sideA',
                                sideB: '$sideB',
                            },
                            totalMatches: { $sum: 1 },
                            matchTotalSideAWins: { $sum: { $cond: ['$_sideAWonMatch', 1, 0] } },
                            matchTotalSideBWins: { $sum: { $cond: ['$_sideBWonMatch', 1, 0] } },
                            matchTotalDraws: { $sum: { $cond: ['$_matchDraw', 1, 0] } },
                            matchOtpSideAWins: { $sum: { $cond: [{ $and: ['$_matchSideAFirst', '$_sideAWonMatch'] }, 1, 0] } },
                            matchOtpSideBWins: { $sum: { $cond: [{ $and: ['$_matchSideAFirst', '$_sideBWonMatch'] }, 1, 0] } },
                            matchOtpDraws: { $sum: { $cond: [{ $and: ['$_matchSideAFirst', '$_matchDraw'] }, 1, 0] } },
                            matchOtdSideAWins: { $sum: { $cond: [{ $and: ['$_matchSideASecond', '$_sideAWonMatch'] }, 1, 0] } },
                            matchOtdSideBWins: { $sum: { $cond: [{ $and: ['$_matchSideASecond', '$_sideBWonMatch'] }, 1, 0] } },
                            matchOtdDraws: { $sum: { $cond: [{ $and: ['$_matchSideASecond', '$_matchDraw'] }, 1, 0] } },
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

    // Build a lookup for Bo3 match-level OTP/OTD per color pair
    const bo3ColorPairMap = new Map<string, Bo3ColorPairOtpOtdAggResult>();
    for (const r of (result.bo3OtpOtdByColorPair ?? []) as Bo3ColorPairOtpOtdAggResult[]) {
        bo3ColorPairMap.set(
            `${r._id.matchmakingType}|${r._id.format}|${r._id.mode}|${r._id.setId}|${r._id.colorPair}`,
            r
        );
    }

    const otpOtdByColorPair: IOtpOtdColorPairStats[] = (result.otpOtdByColorPair ?? []).map((r: ColorPairOtpOtdAggResult) => {
        const key = `${r._id.matchmakingType}|${r._id.format}|${r._id.mode}|${r._id.setId}|${r._id.colorPair}`;
        const bo3 = bo3ColorPairMap.get(key);

        // Match-level structured breakdown: Bo3 uses dedicated match stats, Bo1 treats each game as a match
        const matchTotalWins = bo3 ? bo3.matchTotalWins : r.totalWins;
        const matchTotalLosses = bo3 ? bo3.matchTotalLosses : r.totalLosses;
        const matchTotalDraws = bo3 ? bo3.matchTotalDraws : r.totalDraws;
        const matchOtpWins = bo3 ? bo3.matchOtpWins : r.otpWins;
        const matchOtpLosses = bo3 ? bo3.matchOtpLosses : r.otpLosses;
        const matchOtpDraws = bo3 ? bo3.matchOtpDraws : r.otpDraws;
        const matchOtdWins = bo3 ? bo3.matchOtdWins : r.otdWins;
        const matchOtdLosses = bo3 ? bo3.matchOtdLosses : r.otdLosses;
        const matchOtdDraws = bo3 ? bo3.matchOtdDraws : r.otdDraws;

        return {
            matchmakingType: r._id.matchmakingType,
            format: r._id.format,
            mode: r._id.mode,
            setId: r._id.setId,
            colorPair: r._id.colorPair,
            uniquePlayers: r.uniquePlayers,
            avgDurationMs: r.avgDurationMs,
            avgTurnNumber: r.avgTurnNumber,
            totalGames: r.totalGames,
            // Structured W/L/D breakdown
            total: { wins: r.totalWins, losses: r.totalLosses, draws: r.totalDraws },
            otp: { wins: r.otpWins, losses: r.otpLosses, draws: r.otpDraws },
            otd: { wins: r.otdWins, losses: r.otdLosses, draws: r.otdDraws },
            totalMatches: r.totalMatches,
            matchTotal: { wins: matchTotalWins, losses: matchTotalLosses, draws: matchTotalDraws },
            matchOtp: { wins: matchOtpWins, losses: matchOtpLosses, draws: matchOtpDraws },
            matchOtd: { wins: matchOtdWins, losses: matchOtdLosses, draws: matchOtdDraws },
        };
    });

    // Build a lookup for Bo3 match-level archetype stats
    const bo3ArchetypeMap = new Map<string, Bo3ArchetypeAggResult>();
    for (const r of (result.bo3ArchetypeMatchups ?? []) as Bo3ArchetypeAggResult[]) {
        bo3ArchetypeMap.set(
            `${r._id.matchmakingType}|${r._id.format}|${r._id.mode}|${r._id.setId}|${r._id.sideA}|${r._id.sideB}`,
            r
        );
    }

    const archetypeMatchups: IArchetypeMatchupStats[] = (result.archetypeMatchups ?? []).map((r: ArchetypeAggResult) => {
        const key = `${r._id.matchmakingType}|${r._id.format}|${r._id.mode}|${r._id.setId}|${r._id.sideA}|${r._id.sideB}`;
        const bo3 = bo3ArchetypeMap.get(key);

        const total = { sideAWins: r.totalSideAWins, sideBWins: r.totalSideBWins, draws: r.totalDraws };
        const otp = { sideAWins: r.otpSideAWins, sideBWins: r.otpSideBWins, draws: r.otpDraws };
        const otd = { sideAWins: r.otdSideAWins, sideBWins: r.otdSideBWins, draws: r.otdDraws };

        // Bo1: match === game (mirror game-level structured counts).
        // Bo3: use match-level stats from bo3ArchetypeMap.
        const matchTotal = bo3
            ? { sideAWins: bo3.matchTotalSideAWins, sideBWins: bo3.matchTotalSideBWins, draws: bo3.matchTotalDraws }
            : total;
        const matchOtp = bo3
            ? { sideAWins: bo3.matchOtpSideAWins, sideBWins: bo3.matchOtpSideBWins, draws: bo3.matchOtpDraws }
            : otp;
        const matchOtd = bo3
            ? { sideAWins: bo3.matchOtdSideAWins, sideBWins: bo3.matchOtdSideBWins, draws: bo3.matchOtdDraws }
            : otd;

        return {
            matchmakingType: r._id.matchmakingType,
            format: r._id.format,
            mode: r._id.mode,
            setId: r._id.setId,
            sideA: r._id.sideA,
            sideB: r._id.sideB,
            uniquePlayers: r.uniquePlayers,
            avgDurationMs: r.avgDurationMs,
            avgTurnNumber: r.avgTurnNumber,
            games: r.games,
            total,
            otp,
            otd,
            totalMatches: r.totalMatches,
            matchTotal,
            matchOtp,
            matchOtd,
        };
    });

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
        minDurationMsBySetId: Object.fromEntries(
            result.durationBySetId
                .filter((r: { _id: string; minDurationMs: number | null }) => r.minDurationMs != null)
                .map((r: { _id: string; minDurationMs: number }) => [r._id, r.minDurationMs])
        ),
        maxDurationMsBySetId: Object.fromEntries(
            result.durationBySetId
                .filter((r: { _id: string; maxDurationMs: number | null }) => r.maxDurationMs != null)
                .map((r: { _id: string; maxDurationMs: number }) => [r._id, r.maxDurationMs])
        ),

        avgTurnNumber: round2(summary.avgTurnNumber),

        firstPlayerWins: summary.firstPlayerWins,
        firstPlayerGames: summary.firstPlayerGames,

        totalDraws: summary.totalDraws,

        avgWinnerLore: round2(lore.avgWinnerLore),
        avgLoserLore: round2(lore.avgLoserLore),
        avgLoreDifference: round2(lore.avgLoreDifference),
        closeGames: lore.closeGames,

        otpOtdByContext,
        otpOtdByColorPair,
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
    await db.collection(COLLECTION_NAMES.STATS_DAILY_GAME_STATS).createIndex({ date: 1 }, { unique: true });

    let saved = 0;
    let skipped = 0;

    for (const date of dates) {
        const stats = await aggregateDay(db, date);

        if (stats.totalGames === 0) {
            console.log(`  ${date}: no games — skipping`);
            skipped++;
            continue;
        }

        await db.collection(COLLECTION_NAMES.STATS_DAILY_GAME_STATS).replaceOne(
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
