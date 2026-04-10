import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { MongoClient } from 'mongodb';
import process from 'process';
import type {
    IDeckDataEntity,
    IDeckStatsEntity,
    IGameRecordEntity,
    IPlayerSnapshot,
    IRecentGameResult,
    IStatBlock,
    IStatBreakdown,
    IColorMatchupRecord,
    IUserProfileDataEntity,
    GameResult,
} from '../server/services/MongoDBInterfaces';
import { MONGODB_DATABASE_NAME } from '../server/services/MongoDBService';
import { LorcanaGameFormat, GamesToWinMode, MatchmakingType } from '../server/LorcanaGameFormat';
import { Role } from '../server/utils/RoleUtils';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';

if (!MONGODB_URI) {
    throw new Error(
        'MONGODB_URI environment variable is required and must include credentials and database name in the URI.'
    );
}

// ---------------------------------------------------------------------------
// Seeded PRNG (mulberry32) — deterministic, no external deps
// ---------------------------------------------------------------------------

function mulberry32(seed: number): () => number {
    let s = seed;
    return function () {
        s += 0x6d2b79f5;
        let t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const rand = mulberry32(20260324);

function randInt(min: number, max: number): number {
    return Math.floor(rand() * (max - min + 1)) + min;
}

function randPick<T>(arr: T[]): T {
    return arr[Math.floor(rand() * arr.length)];
}

// ---------------------------------------------------------------------------
// Static seed data
// ---------------------------------------------------------------------------

const SEED_USERS: IUserProfileDataEntity[] = [
    {
        id: 'seed_qui',
        username: 'Qui',
        email: 'qui@dev.local',
        createdAt: '2025-01-15T10:00:00.000Z',
        lastLogin: '2026-03-20T18:00:00.000Z',
        usernameLastUpdatedAt: '2025-01-15T10:00:00.000Z',
        preferences: { cardback: '1', avatar: 'common/profile-3' },
        showWelcomeMessage: false,
        needsUsernameChange: false,
    },
    {
        id: 'seed_quo',
        username: 'Quo',
        email: 'quo@dev.local',
        createdAt: '2025-03-01T14:00:00.000Z',
        lastLogin: '2026-03-22T20:00:00.000Z',
        usernameLastUpdatedAt: '2025-03-01T14:00:00.000Z',
        preferences: { cardback: '1', avatar: 'common/profile-4' },
        showWelcomeMessage: false,
        needsUsernameChange: false,
    },
    {
        id: 'seed_qua',
        username: 'Qua',
        email: 'qua@dev.local',
        createdAt: '2025-06-10T09:00:00.000Z',
        lastLogin: '2026-03-23T15:00:00.000Z',
        usernameLastUpdatedAt: '2025-06-10T09:00:00.000Z',
        preferences: { cardback: '1', avatar: 'common/profile-5' },
        showWelcomeMessage: false,
        needsUsernameChange: false,
    },
];

const ALL_USER_IDS = [
    'dev_exe66',
    'dev_th3w4y',
    'seed_qui',
    'seed_quo',
    'seed_qua',
];

interface DeckDefinition {
    userId: string;
    deckNum: number;
    name: string;
    colors: string[];
}

const DECK_DEFINITIONS: DeckDefinition[] = [
    // dev_exe66
    { userId: 'dev_exe66', deckNum: 1, name: 'Amber Steel Control', colors: ['amber', 'steel'] },
    { userId: 'dev_exe66', deckNum: 2, name: 'Amethyst Ruby Aggro', colors: ['amethyst', 'ruby'] },
    { userId: 'dev_exe66', deckNum: 3, name: 'Emerald Sapphire Ramp', colors: ['emerald', 'sapphire'] },
    // dev_th3w4y
    { userId: 'dev_th3w4y', deckNum: 1, name: 'Ruby Steel Midrange', colors: ['ruby', 'steel'] },
    { userId: 'dev_th3w4y', deckNum: 2, name: 'Amber Amethyst Songs', colors: ['amber', 'amethyst'] },
    { userId: 'dev_th3w4y', deckNum: 3, name: 'Emerald Ruby Bounce', colors: ['emerald', 'ruby'] },
    // seed_qui
    { userId: 'seed_qui', deckNum: 1, name: 'Sapphire Steel Items', colors: ['sapphire', 'steel'] },
    { userId: 'seed_qui', deckNum: 2, name: 'Amber Emerald Flood', colors: ['amber', 'emerald'] },
    { userId: 'seed_qui', deckNum: 3, name: 'Amethyst Sapphire Control', colors: ['amethyst', 'sapphire'] },
    { userId: 'seed_qui', deckNum: 4, name: 'Ruby Steel Mirror', colors: ['ruby', 'steel'] },       // mirrors dev_th3w4y deck1
    // seed_quo
    { userId: 'seed_quo', deckNum: 1, name: 'Amber Ruby Rush', colors: ['amber', 'ruby'] },
    { userId: 'seed_quo', deckNum: 2, name: 'Emerald Steel Discard', colors: ['emerald', 'steel'] },
    { userId: 'seed_quo', deckNum: 3, name: 'Amethyst Emerald Ramp', colors: ['amethyst', 'emerald'] },
    { userId: 'seed_quo', deckNum: 4, name: 'Amber Steel Mirror', colors: ['amber', 'steel'] },     // mirrors dev_exe66 deck1
    // seed_qua
    { userId: 'seed_qua', deckNum: 1, name: 'Ruby Sapphire Evasive', colors: ['ruby', 'sapphire'] },
    { userId: 'seed_qua', deckNum: 2, name: 'Amber Sapphire Locations', colors: ['amber', 'sapphire'] },
    { userId: 'seed_qua', deckNum: 3, name: 'Amethyst Steel Ward', colors: ['amethyst', 'steel'] },
];

const RECENT_SET_IDS = ['set10', 'set11'];

// ---------------------------------------------------------------------------
// Bot seed data (mirrors BotUser avatars and defaults)
// ---------------------------------------------------------------------------

const BOT_DEFINITIONS = [
    { id: 'bot_ursula', username: 'Ursula', avatar: 'legendary/profile-18', cardback: '1' },
    { id: 'bot_scar', username: 'Scar', avatar: 'legendary/profile-3', cardback: '1' },
] as const;

const BOT_DECK_DEFINITIONS: DeckDefinition[] = [
    { userId: 'bot_ursula', deckNum: 1, name: 'Ursula Bot Deck', colors: ['amethyst', 'emerald'] },
    { userId: 'bot_scar', deckNum: 1, name: 'Scar Bot Deck', colors: ['ruby', 'amber'] },
];

// ---------------------------------------------------------------------------
// Mock deckJSON per ink color combination (reusable, not randomly generated)
// Each list sums to 60 cards across 15 entries.
// ---------------------------------------------------------------------------

interface DeckJsonEntry {
    id: string; internal_name: string; count: number; ink_colors: string[]; type: string;
}

interface CardMapEntry {
    id: string;
    internal_name: string;
    set: string;
    ink_colors: string[];
    type: string;
}

let RECENT_CARD_POOL: CardMapEntry[] | null = null;

function getRecentCardPool(): CardMapEntry[] {
    if (RECENT_CARD_POOL) {
        return RECENT_CARD_POOL;
    }

    const cardMapPath = path.join(__dirname, '..', 'test', 'json', '_cardMap.json');
    const raw = fs.readFileSync(cardMapPath, 'utf8');
    const parsed = JSON.parse(raw) as CardMapEntry[];

    // Prefer the newest set (WSP), but allow WHI as a fallback to ensure each ink color
    // has enough cards of each type to satisfy the seed deck template.
    const preferredSets = new Set(['WSP', 'WHI']);

    RECENT_CARD_POOL = parsed
        .filter((c) => preferredSets.has(c?.set))
        .filter((c) => typeof c?.id === 'string' && typeof c?.internal_name === 'string')
        .filter((c) => Array.isArray(c?.ink_colors) && c.ink_colors.length > 0)
        .filter((c) => typeof c?.type === 'string');

    return RECENT_CARD_POOL;
}

function takeCardsOrThrow(
    inkColor: string,
    type: CardMapEntry['type'],
    count: number
): CardMapEntry[] {
    const setPriority = (set: string): number => {
        if (set === 'WSP') {
            return 0;
        }
        if (set === 'WHI') {
            return 1;
        }
        return 2;
    };

    const pool = getRecentCardPool()
        .filter((c) => c.type === type)
        .filter((c) => c.ink_colors.includes(inkColor))
        .slice()
        .sort((a, b) => {
            const bySet = setPriority(a.set) - setPriority(b.set);
            if (bySet !== 0) {
                return bySet;
            }
            return a.id.localeCompare(b.id);
        });

    if (pool.length < count) {
        throw new Error(
            `Not enough WSP/WHI cards for inkColor=${inkColor} type=${type}. Needed ${count}, found ${pool.length}.`
        );
    }
    return pool.slice(0, count);
}

function makeMockDeckJSON(colors: string[]): DeckJsonEntry[] {
    const [c1, c2] = [...colors].sort();
    const c1Chars = takeCardsOrThrow(c1, 'character', 4);
    const c1Actions = takeCardsOrThrow(c1, 'action', 3); // 2 actions + 1 "song" slot (still type action)
    const c1Items = takeCardsOrThrow(c1, 'item', 1);

    const c2Chars = takeCardsOrThrow(c2, 'character', 4);
    const c2Actions = takeCardsOrThrow(c2, 'action', 1);
    const c2Items = takeCardsOrThrow(c2, 'item', 1);
    const c2Locations = takeCardsOrThrow(c2, 'location', 1);

    return [
        { id: c1Chars[0].id, internal_name: c1Chars[0].internal_name, count: 4, ink_colors: [c1], type: 'character' },
        { id: c1Chars[1].id, internal_name: c1Chars[1].internal_name, count: 4, ink_colors: [c1], type: 'character' },
        { id: c1Chars[2].id, internal_name: c1Chars[2].internal_name, count: 4, ink_colors: [c1], type: 'character' },
        { id: c1Chars[3].id, internal_name: c1Chars[3].internal_name, count: 4, ink_colors: [c1], type: 'character' },
        { id: c1Actions[0].id, internal_name: c1Actions[0].internal_name, count: 4, ink_colors: [c1], type: 'action' },
        { id: c1Actions[1].id, internal_name: c1Actions[1].internal_name, count: 4, ink_colors: [c1], type: 'action' },
        { id: c1Items[0].id, internal_name: c1Items[0].internal_name, count: 4, ink_colors: [c1], type: 'item' },
        { id: c1Actions[2].id, internal_name: c1Actions[2].internal_name, count: 4, ink_colors: [c1], type: 'action' },
        { id: c2Chars[0].id, internal_name: c2Chars[0].internal_name, count: 4, ink_colors: [c2], type: 'character' },
        { id: c2Chars[1].id, internal_name: c2Chars[1].internal_name, count: 4, ink_colors: [c2], type: 'character' },
        { id: c2Chars[2].id, internal_name: c2Chars[2].internal_name, count: 4, ink_colors: [c2], type: 'character' },
        { id: c2Chars[3].id, internal_name: c2Chars[3].internal_name, count: 4, ink_colors: [c2], type: 'character' },
        { id: c2Actions[0].id, internal_name: c2Actions[0].internal_name, count: 4, ink_colors: [c2], type: 'action' },
        { id: c2Items[0].id, internal_name: c2Items[0].internal_name, count: 4, ink_colors: [c2], type: 'item' },
        { id: c2Locations[0].id, internal_name: c2Locations[0].internal_name, count: 4, ink_colors: [c2], type: 'location' },
    ];
}

const DECK_JSON_BY_COLORS = new Map<string, DeckJsonEntry[]>();
for (const def of [...DECK_DEFINITIONS, ...BOT_DECK_DEFINITIONS]) {
    const key = [...def.colors].sort().join('/');
    if (!DECK_JSON_BY_COLORS.has(key)) {
        DECK_JSON_BY_COLORS.set(key, makeMockDeckJSON(def.colors));
    }
}

// ---------------------------------------------------------------------------
// Helper: generate realistic lore values based on game outcome
// Winner by gameRules always has 20+. Loser/conceder has less.
// ---------------------------------------------------------------------------

function generateLore(winnerId: string | 'draw', playerId: string, endedReason: string): number {
    if (winnerId === 'draw') {
        return 20; // both reached 20 simultaneously
    }
    if (winnerId === playerId) {
        // Winner: always 20 for gameRules/deckOut, possibly 20 for concede (opponent conceded)
        return 20;
    }
    // Loser
    if (endedReason === 'concede') {
        return randInt(0, 18); // conceded at various points
    }
    // Lost by gameRules (opponent reached 20) or deckOut
    return randInt(5, 19);
}

// ---------------------------------------------------------------------------
// Helper: sort colors key for matchup records
// ---------------------------------------------------------------------------

function sortedColorsKey(colors: string[]): string {
    return [...colors].sort().join('/');
}

// ---------------------------------------------------------------------------
// Helper: build a blank stat block
// ---------------------------------------------------------------------------

function emptyStatBlock(): IStatBlock {
    return {
        total: { wins: 0, losses: 0, draws: 0 },
        otp: { wins: 0, losses: 0, draws: 0 },
        otd: { wins: 0, losses: 0, draws: 0 },
    };
}

// ---------------------------------------------------------------------------
// Helper: build a blank deck stats entity
// ---------------------------------------------------------------------------

function emptyDeckStats(deckId: string, userId: string): IDeckStatsEntity {
    return {
        deckId,
        userId,
        overall: emptyStatBlock(),
        breakdowns: [],
        recentResults: [],
        updatedAt: new Date().toISOString(),
    };
}

// ---------------------------------------------------------------------------
// Helper: find or create a breakdown entry
// ---------------------------------------------------------------------------

function findOrCreateBreakdown(
    stats: IDeckStatsEntity,
    matchmakingType: MatchmakingType,
    format: LorcanaGameFormat,
    mode: GamesToWinMode,
    setId: string
): IStatBreakdown {
    let bd = stats.breakdowns.find(
        (b) =>
            b.matchmakingType === matchmakingType &&
            b.format === format &&
            b.mode === mode &&
            b.setId === setId
    );
    if (!bd) {
        bd = {
            matchmakingType,
            format,
            mode,
            setId,
            stats: emptyStatBlock(),
            matchups: [],
            currentWinStreak: 0,
            longestWinStreak: 0,
        };
        stats.breakdowns.push(bd);
    }
    return bd;
}

// ---------------------------------------------------------------------------
// Helper: find or create a color matchup record in any IColorMatchupRecord[]
// ---------------------------------------------------------------------------

function findOrCreateMatchupInArray(
    arr: IColorMatchupRecord[],
    opponentColors: string
): IColorMatchupRecord {
    let mu = arr.find((m) => m.opponentColors === opponentColors);
    if (!mu) {
        mu = {
            opponentColors,
            total: { wins: 0, losses: 0, draws: 0 },
            otp: { wins: 0, losses: 0, draws: 0 },
            otd: { wins: 0, losses: 0, draws: 0 },
        };
        arr.push(mu);
    }
    return mu;
}

// ---------------------------------------------------------------------------
// Helper: find or create a color matchup record inside a breakdown (game-level)
// ---------------------------------------------------------------------------

function findOrCreateMatchup(
    bd: IStatBreakdown,
    opponentColors: string
): IColorMatchupRecord {
    return findOrCreateMatchupInArray(bd.matchups, opponentColors);
}

// ---------------------------------------------------------------------------
// Helper: record a single game result into a stat block
// ---------------------------------------------------------------------------

function applyResult(
    block: IStatBlock,
    result: GameResult,
    otp: boolean
): void {
    const sub = otp ? block.otp : block.otd;
    if (result === 'win') {
        block.total.wins += 1;
        sub.wins += 1;
    } else if (result === 'loss') {
        block.total.losses += 1;
        sub.losses += 1;
    } else {
        block.total.draws += 1;
        sub.draws += 1;
    }
}

// ---------------------------------------------------------------------------
// Helper: keep at most 10 recentResults per (setId × matchmakingType × mode × format)
// The array is assumed to be ordered newest-first (we unshift before calling this).
// ---------------------------------------------------------------------------

const RECENT_RESULTS_PER_CONTEXT = 10;

function pruneRecentResults(results: IRecentGameResult[]): IRecentGameResult[] {
    const countByContext = new Map<string, number>();
    const kept: IRecentGameResult[] = [];
    for (const r of results) {
        const key = `${r.setId}|${r.matchmakingType}|${r.mode}|${r.format}`;
        const count = countByContext.get(key) ?? 0;
        if (count < RECENT_RESULTS_PER_CONTEXT) {
            kept.push(r);
            countByContext.set(key, count + 1);
        }
    }
    return kept;
}

// ---------------------------------------------------------------------------
// Helper: build a player snapshot for seed records
// ---------------------------------------------------------------------------

function getPlayerSnapshot(userId: string): IPlayerSnapshot {
    const seedUser = SEED_USERS.find((u) => u.id === userId);
    if (seedUser) {
        return {
            userId,
            username: seedUser.username,
            role: (seedUser.role as Role) ?? Role.Common,
            avatar: seedUser.preferences?.avatar,
            cardback: seedUser.preferences?.cardback,
        };
    }
    const bot = BOT_DEFINITIONS.find((b) => b.id === userId);
    if (bot) {
        return {
            userId,
            username: bot.username,
            role: Role.Common,
            avatar: bot.avatar,
            cardback: bot.cardback,
        };
    }
    return {
        userId,
        username: `Player-${userId}`,
        role: Role.Common,
    };
}

// ---------------------------------------------------------------------------
// Helper: update win streak fields on a breakdown
// ---------------------------------------------------------------------------

function updateWinStreak(bd: IStatBreakdown, result: GameResult): void {
    if (result === 'win') {
        bd.currentWinStreak += 1;
        if (bd.currentWinStreak > bd.longestWinStreak) {
            bd.longestWinStreak = bd.currentWinStreak;
        }
    } else {
        bd.currentWinStreak = 0;
    }
}

// ---------------------------------------------------------------------------
// Step 1: Seed users
// ---------------------------------------------------------------------------

async function seedUsers(db: ReturnType<MongoClient['db']>): Promise<void> {
    console.log('\n--- Step 1: Seeding users ---');
    const collection = db.collection<IUserProfileDataEntity>('userProfiles');
    for (const user of SEED_USERS) {
        await collection.replaceOne({ id: user.id }, user, { upsert: true });
        console.log(`  Upserted user: ${user.username} (${user.id})`);
    }
    console.log(`  Done. Upserted ${SEED_USERS.length} seed users.`);
}

// ---------------------------------------------------------------------------
// Step 2: Seed decks
// ---------------------------------------------------------------------------

function buildDecks(): IDeckDataEntity[] {
    const BASE_DATE = new Date('2025-06-01T00:00:00.000Z');

    return [...DECK_DEFINITIONS, ...BOT_DECK_DEFINITIONS].map((def) => {
        const createdAt = new Date(
            BASE_DATE.getTime() + randInt(0, 180) * 24 * 60 * 60 * 1000
        ).toISOString();
        const updatedAt = new Date(
            new Date(createdAt).getTime() + randInt(0, 30) * 24 * 60 * 60 * 1000
        ).toISOString();

        const isBotDeck = BOT_DECK_DEFINITIONS.some((b) => b.userId === def.userId);
        return {
            id: `${def.userId}-deck${def.deckNum}`,
            userId: def.userId,
            deck: {
                name: def.name,
                favourite: def.deckNum === 1,
                isBuiltInDeck: isBotDeck,
                deckJSON: DECK_JSON_BY_COLORS.get([...def.colors].sort().join('/')) ?? [],
                ink_colors: def.colors,
                gameFormats: [LorcanaGameFormat.Core, LorcanaGameFormat.Infinity],
            },
            isDeleted: false,
            createdAt,
            updatedAt,
        };
    });
}

async function seedDecks(
    db: ReturnType<MongoClient['db']>,
    decks: IDeckDataEntity[]
): Promise<void> {
    console.log('\n--- Step 2: Seeding decks ---');
    const collection = db.collection<IDeckDataEntity>('decks');
    for (const deck of decks) {
        await collection.replaceOne({ id: deck.id }, deck, { upsert: true });
        console.log(`  Upserted deck: ${deck.deck.name} (${deck.id})`);
    }
    console.log(`  Done. Upserted ${decks.length} decks.`);
}

// ---------------------------------------------------------------------------
// Step 3: Generate game records
// ---------------------------------------------------------------------------

function getDeckIdsForUser(userId: string): string[] {
    return DECK_DEFINITIONS.filter((d) => d.userId === userId).map(
        (d) => `${d.userId}-deck${d.deckNum}`
    );
}

function getDeckColors(deckId: string): string[] {
    const def = [...DECK_DEFINITIONS, ...BOT_DECK_DEFINITIONS].find(
        (d) => `${d.userId}-deck${d.deckNum}` === deckId
    );
    return def ? def.colors : [];
}

interface _GameMatchSpec {
    player1Id: string;
    player2Id: string;
    player1DeckId: string;
    player2DeckId: string;
    format: LorcanaGameFormat;
    mode: GamesToWinMode;
    setId: string;
    startedAt: Date;
}

function pickTwoDistinctUsers(): [string, string] {
    const idx1 = Math.floor(rand() * ALL_USER_IDS.length);
    let idx2 = Math.floor(rand() * (ALL_USER_IDS.length - 1));
    if (idx2 >= idx1) {
        idx2 += 1;
    }
    return [ALL_USER_IDS[idx1], ALL_USER_IDS[idx2]];
}

interface MirrorPair {
    p1: string;
    p1Deck: string;
    p2: string;
    p2Deck: string;
}

// Mirror match pairs: (playerA, deckA) vs (playerB, deckB) — same ink_colors on both sides.
const MIRROR_PAIRS: MirrorPair[] = [
    { p1: 'dev_exe66', p1Deck: 'dev_exe66-deck1', p2: 'seed_quo', p2Deck: 'seed_quo-deck4' }, // amber/steel
    { p1: 'dev_th3w4y', p1Deck: 'dev_th3w4y-deck1', p2: 'seed_qui', p2Deck: 'seed_qui-deck4' }, // ruby/steel
];

function generateGameRecords(): IGameRecordEntity[] {
    const records: IGameRecordEntity[] = [];

    // Distribute games across 10 days: yesterday going backward (days 1–10 before today)
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const DAY_MS = 24 * 60 * 60 * 1000;
    const dayStarts: number[] = [];
    for (let i = 1; i <= 10; i++) {
        dayStarts.push(today.getTime() - i * DAY_MS);
    }

    let matchIndex = 0;

    // --- Deterministic mirror matches ---
    // 30 mirror games (15 per pair) spread across sets, formats, modes and days
    // so that archetype matchup stats always contain same-color entries.
    const MIRRORS_PER_PAIR = 15;
    const mirrorFormats: LorcanaGameFormat[] = [LorcanaGameFormat.Core, LorcanaGameFormat.Infinity];
    const mirrorModes: GamesToWinMode[] = [GamesToWinMode.BestOfOne, GamesToWinMode.BestOfThree];
    const mirrorMM: MatchmakingType[] = [MatchmakingType.Quick, MatchmakingType.Ranked, MatchmakingType.Private];

    for (const pair of MIRROR_PAIRS) {
        for (let i = 0; i < MIRRORS_PER_PAIR; i++) {
            const format = mirrorFormats[i % mirrorFormats.length];
            const mode = mirrorModes[i % mirrorModes.length];
            const mm = mirrorMM[i % mirrorMM.length];
            const setId = RECENT_SET_IDS[i % RECENT_SET_IDS.length];
            const dayStart = dayStarts[i % dayStarts.length];
            const startedAt = new Date(dayStart + Math.floor(rand() * DAY_MS));
            const matchId = `mirror-match-${matchIndex}`;

            if (mode === GamesToWinMode.BestOfOne) {
                records.push(buildBo1Game(
                    records.length, matchId,
                    pair.p1, pair.p2, pair.p1Deck, pair.p2Deck,
                    format, mm, setId, startedAt,
                ));
            } else {
                for (const r of buildBo3Games(
                    records.length, matchId,
                    pair.p1, pair.p2, pair.p1Deck, pair.p2Deck,
                    format, mm, setId, startedAt,
                )) {
                    records.push(r);
                }
            }
            matchIndex += 1;
        }
    }

    // We target ~2000 total game records.
    // Bo1 → 1 record per match; Bo3 → 2-3 records per match.
    // We loop until we have >= 2000 records.
    while (records.length < 2000) {
        const [p1, p2] = pickTwoDistinctUsers();
        const p1Decks = getDeckIdsForUser(p1);
        const p2Decks = getDeckIdsForUser(p2);
        const p1DeckId = randPick(p1Decks);
        const p2DeckId = randPick(p2Decks);
        const format: LorcanaGameFormat =
            rand() < 0.7 ? LorcanaGameFormat.Core : LorcanaGameFormat.Infinity;
        const mode: GamesToWinMode =
            rand() < 0.85 ? GamesToWinMode.BestOfOne : GamesToWinMode.BestOfThree;
        const mmRoll = rand();
        const matchmakingType: MatchmakingType =
            mmRoll < 0.50 ? MatchmakingType.Quick
                : mmRoll < 0.85 ? MatchmakingType.Ranked
                    : MatchmakingType.Private;
        const setId = randPick(RECENT_SET_IDS);
        const dayStart = dayStarts[matchIndex % 10];
        const startedAt = new Date(
            dayStart + Math.floor(rand() * DAY_MS)
        );
        const matchId = `seed-match-${matchIndex}`;

        if (mode === GamesToWinMode.BestOfOne) {
            const game = buildBo1Game(
                records.length,
                matchId,
                p1,
                p2,
                p1DeckId,
                p2DeckId,
                format,
                matchmakingType,
                setId,
                startedAt
            );
            records.push(game);
        } else {
            // Bo3: generate 2 or 3 games
            const bo3Records = buildBo3Games(
                records.length,
                matchId,
                p1,
                p2,
                p1DeckId,
                p2DeckId,
                format,
                matchmakingType,
                setId,
                startedAt
            );
            for (const r of bo3Records) {
                records.push(r);
            }
        }

        matchIndex += 1;
    }

    // --- Bot games: ~2% of total records ---
    // Each bot game is always Bo1 (bots only play Bo1 in production).
    const BOT_GAME_COUNT = Math.round(records.length * 0.02);
    for (let i = 0; i < BOT_GAME_COUNT; i++) {
        const userId = randPick(ALL_USER_IDS);
        const userDecks = getDeckIdsForUser(userId);
        const deckId = randPick(userDecks);
        const bot = BOT_DEFINITIONS[Math.floor(rand() * BOT_DEFINITIONS.length)];
        const botDeckId = `${bot.id}-deck1`;

        // Randomly assign which side is player1/player2
        const [p1, p2, p1Deck, p2Deck] =
            rand() < 0.5
                ? [userId, bot.id, deckId, botDeckId]
                : [bot.id, userId, botDeckId, deckId];

        const dayStart = dayStarts[matchIndex % dayStarts.length];
        const startedAt = new Date(dayStart + Math.floor(rand() * DAY_MS));
        const matchId = `bot-match-${matchIndex}`;

        records.push(buildBo1Game(
            records.length,
            matchId,
            p1, p2, p1Deck, p2Deck,
            LorcanaGameFormat.Core,
            MatchmakingType.Bot,
            randPick(RECENT_SET_IDS),
            startedAt,
        ));
        matchIndex += 1;
    }

    return records;
}

function buildBo1Game(
    index: number,
    matchId: string,
    p1: string,
    p2: string,
    p1DeckId: string,
    p2DeckId: string,
    format: LorcanaGameFormat,
    matchmakingType: MatchmakingType,
    setId: string,
    startedAt: Date
): IGameRecordEntity {
    const gameId = `seed-game-${index}`;
    const firstPlayerId = rand() < 0.5 ? p1 : p2;
    const durationMs = randInt(5, 30) * 60 * 1000;
    const endedAt = new Date(startedAt.getTime() + durationMs);
    const turnNumber = randInt(5, 20);
    const roll = rand();
    const winnerId: string | 'draw' =
        roll < 0.5 ? p1 : roll < 0.95 ? p2 : 'draw';
    const endedReasonRoll = rand();
    const endedReason = endedReasonRoll < 0.10 ? 'concede'
        : endedReasonRoll < 0.13 ? 'deckOut'
            : 'gameRules';

    const p1Colors = getDeckColors(p1DeckId);
    const p2Colors = getDeckColors(p2DeckId);

    return {
        gameId,
        matchId,
        sequenceNumber: 1,
        gameFormat: format,
        gamesToWinMode: GamesToWinMode.BestOfOne,
        matchmakingType,
        player1Id: p1,
        player2Id: p2,
        player1DeckId: p1DeckId,
        player2DeckId: p2DeckId,
        ...(p1Colors.length > 0 ? { player1DeckColors: p1Colors } : {}),
        ...(p2Colors.length > 0 ? { player2DeckColors: p2Colors } : {}),
        player1Snapshot: getPlayerSnapshot(p1),
        player2Snapshot: getPlayerSnapshot(p2),
        winnerId,
        firstPlayerId,
        gameWinHistory: {
            gamesToWinMode: GamesToWinMode.BestOfOne,
            lastWinnerId: winnerId === 'draw' ? undefined : winnerId,
        },
        startedAt: startedAt.toISOString(),
        endedAt: endedAt.toISOString(),
        durationMs,
        turnNumber,
        endedReason,
        player1Lore: generateLore(winnerId, p1, endedReason),
        player2Lore: generateLore(winnerId, p2, endedReason),
        setId,
        chatLog: [
            {
                date: startedAt,
                message: { alert: { type: 'info', message: 'Game started' } },
            },
            {
                date: endedAt,
                message: { alert: { type: 'info', message: 'Game ended' } },
            },
        ],
    };
}

function buildBo3Games(
    startIndex: number,
    matchId: string,
    p1: string,
    p2: string,
    p1DeckId: string,
    p2DeckId: string,
    format: LorcanaGameFormat,
    matchmakingType: MatchmakingType,
    setId: string,
    matchStartedAt: Date
): IGameRecordEntity[] {
    const records: IGameRecordEntity[] = [];
    const winnerIdsInOrder: (string | 'draw')[] = [];

    let p1Wins = 0;
    let p2Wins = 0;
    let gameOffset = 0;
    let gameNum = 1;

    while (gameNum <= 3 && p1Wins < 2 && p2Wins < 2) {
        const gameId = `seed-game-${startIndex + records.length}`;
        const firstPlayerId = rand() < 0.5 ? p1 : p2;
        const durationMs = randInt(5, 25) * 60 * 1000;
        const startedAt = new Date(matchStartedAt.getTime() + gameOffset);
        const endedAt = new Date(startedAt.getTime() + durationMs);
        gameOffset += durationMs + 2 * 60 * 1000; // 2-min break between games
        const turnNumber = randInt(5, 20);
        const bo3EndReasonRoll = rand();
        const endedReason = bo3EndReasonRoll < 0.08 ? 'concede' : 'gameRules';

        // First two games go to different players
        let winnerId: string | 'draw';
        if (gameNum === 1) {
            winnerId = rand() < 0.5 ? p1 : p2;
        } else if (gameNum === 2) {
            // Give the win to the player who didn't win game 1
            winnerId =
                winnerIdsInOrder[0] === p1 || winnerIdsInOrder[0] === 'draw'
                    ? p2
                    : p1;
        } else {
            // Game 3 decides
            const roll = rand();
            winnerId = roll < 0.5 ? p1 : roll < 0.95 ? p2 : 'draw';
        }

        winnerIdsInOrder.push(winnerId);
        if (winnerId === p1) {
            p1Wins += 1;
        } else if (winnerId === p2) {
            p2Wins += 1;
        }

        const finalWinnerId =
            p1Wins >= 2 ? p1 : p2Wins >= 2 ? p2 : undefined;

        const p1Colors = getDeckColors(p1DeckId);
        const p2Colors = getDeckColors(p2DeckId);

        const record: IGameRecordEntity = {
            gameId,
            matchId,
            sequenceNumber: gameNum,
            gameFormat: format,
            gamesToWinMode: GamesToWinMode.BestOfThree,
            matchmakingType,
            player1Id: p1,
            player2Id: p2,
            player1DeckId: p1DeckId,
            player2DeckId: p2DeckId,
            ...(p1Colors.length > 0 ? { player1DeckColors: p1Colors } : {}),
            ...(p2Colors.length > 0 ? { player2DeckColors: p2Colors } : {}),
            player1Snapshot: getPlayerSnapshot(p1),
            player2Snapshot: getPlayerSnapshot(p2),
            winnerId,
            firstPlayerId,
            gameWinHistory: {
                gamesToWinMode: GamesToWinMode.BestOfThree,
                currentGameNumber: gameNum,
                winnerIdsInOrder: [...winnerIdsInOrder],
            },
            startedAt: startedAt.toISOString(),
            endedAt: endedAt.toISOString(),
            durationMs,
            turnNumber,
            endedReason,
            player1Lore: generateLore(winnerId, p1, endedReason),
            player2Lore: generateLore(winnerId, p2, endedReason),
            setId,
            chatLog: [
                {
                    date: startedAt,
                    message: { alert: { type: 'info', message: 'Game started' } },
                },
                {
                    date: endedAt,
                    message: { alert: { type: 'info', message: 'Game ended' } },
                },
            ],
        };

        // On the final game of the set, record how it ended
        if (finalWinnerId !== undefined) {
            record.gameWinHistory = {
                gamesToWinMode: GamesToWinMode.BestOfThree,
                currentGameNumber: gameNum,
                winnerIdsInOrder: [...winnerIdsInOrder],
                setEndResult: { endedReason: 'wonTwoGames' as any },
            };
        }

        records.push(record);
        gameNum += 1;
    }

    return records;
}

async function seedGameRecords(
    db: ReturnType<MongoClient['db']>,
    records: IGameRecordEntity[]
): Promise<void> {
    console.log('\n--- Step 3: Seeding game records ---');
    const collection = db.collection<IGameRecordEntity>('gameRecords');
    for (const record of records) {
        await collection.replaceOne(
            { gameId: record.gameId },
            record,
            { upsert: true }
        );
    }
    console.log(`  Done. Upserted ${records.length} game records.`);
}

// ---------------------------------------------------------------------------
// Step 4: Compute and seed deck stats
// ---------------------------------------------------------------------------

function computeDeckStats(
    records: IGameRecordEntity[],
    decks: IDeckDataEntity[]
): IDeckStatsEntity[] {
    // Build a map: deckId -> IDeckStatsEntity
    const statsMap = new Map<string, IDeckStatsEntity>();
    for (const deck of decks) {
        statsMap.set(deck.id, emptyDeckStats(deck.id, deck.userId));
    }

    for (const record of records) {
        const { player1Id, player2Id, player1DeckId, player2DeckId, winnerId } = record;
        const format = record.gameFormat;
        const mode = record.gamesToWinMode;
        const setId = record.setId;
        const matchmakingType = record.matchmakingType ?? MatchmakingType.Quick;
        const firstPlayerId = record.firstPlayerId;

        // Process for each player perspective
        const sides: {
            deckId: string;
            playerId: string;
            opponentDeckId: string;
        }[] = [
            { deckId: player1DeckId, playerId: player1Id, opponentDeckId: player2DeckId },
            { deckId: player2DeckId, playerId: player2Id, opponentDeckId: player1DeckId },
        ];

        for (const { deckId, playerId, opponentDeckId } of sides) {
            const stats = statsMap.get(deckId);
            if (!stats) {
                continue;
            }

            const otp = firstPlayerId === playerId;
            let result: GameResult;
            if (winnerId === 'draw') {
                result = 'draw';
            } else {
                result = winnerId === playerId ? 'win' : 'loss';
            }

            const opponentColors = sortedColorsKey(getDeckColors(opponentDeckId));

            // Overall
            applyResult(stats.overall, result, otp);

            // Breakdown
            const bd = findOrCreateBreakdown(stats, matchmakingType, format, mode, setId);
            applyResult(bd.stats, result, otp);
            updateWinStreak(bd, result);

            // Matchup within breakdown
            const mu = findOrCreateMatchup(bd, opponentColors);
            applyResult(mu, result, otp);

            // Match-level stats for Bo1 (match = game)
            if (mode === GamesToWinMode.BestOfOne) {
                if (!stats.overallMatch) {
                    stats.overallMatch = emptyStatBlock();
                }
                applyResult(stats.overallMatch, result, otp);

                if (!bd.matchStats) {
                    bd.matchStats = emptyStatBlock();
                }
                if (!bd.matchMatchups) {
                    bd.matchMatchups = [];
                }
                if (bd.currentMatchWinStreak == null) {
                    bd.currentMatchWinStreak = 0;
                }
                if (bd.longestMatchWinStreak == null) {
                    bd.longestMatchWinStreak = 0;
                }

                applyResult(bd.matchStats, result, otp);

                const matchMu = findOrCreateMatchupInArray(bd.matchMatchups, opponentColors);
                applyResult(matchMu, result, otp);

                if (result === 'win') {
                    bd.currentMatchWinStreak += 1;
                    if (bd.currentMatchWinStreak > bd.longestMatchWinStreak) {
                        bd.longestMatchWinStreak = bd.currentMatchWinStreak;
                    }
                } else {
                    bd.currentMatchWinStreak = 0;
                }
            }

            // Recent results: keep newest 10 per (setId × matchmakingType × mode × format)
            const recentEntry: IRecentGameResult = {
                gameId: record.gameId,
                result,
                opponentColors,
                matchmakingType,
                format,
                mode,
                setId,
                otp,
                playedAt: record.startedAt,
            };
            stats.recentResults.unshift(recentEntry);
            stats.recentResults = pruneRecentResults(stats.recentResults);
        }
    }

    // --- Match-level stats for Bo3 ---
    // Group Bo3 records by matchId, then compute match outcomes.
    const bo3Matches = new Map<string, IGameRecordEntity[]>();
    for (const record of records) {
        if (record.gamesToWinMode === GamesToWinMode.BestOfThree) {
            const group = bo3Matches.get(record.matchId) ?? [];
            group.push(record);
            bo3Matches.set(record.matchId, group);
        }
    }

    for (const [, games] of bo3Matches) {
        // Sort by sequence number so streaks are processed in chronological order
        games.sort((a, b) => a.sequenceNumber - b.sequenceNumber);

        // Count wins per player across all games in the match
        const winsPerPlayer = new Map<string, number>();
        for (const g of games) {
            if (g.winnerId !== 'draw') {
                winsPerPlayer.set(g.winnerId, (winsPerPlayer.get(g.winnerId) ?? 0) + 1);
            }
        }

        // Determine match winner (first player with 2+ wins)
        let matchWinnerId: string | null = null;
        for (const [pid, wins] of winsPerPlayer) {
            if (wins >= 2) {
                matchWinnerId = pid;
                break;
            }
        }

        // If the set is incomplete (no player reached 2 wins), skip
        if (!matchWinnerId) {
            continue;
        }

        const game1 = games[0];
        const { player1Id, player2Id, player1DeckId, player2DeckId } = game1;
        const firstPlayerId = game1.firstPlayerId;
        const format = game1.gameFormat;
        const mode = game1.gamesToWinMode;
        const setId = game1.setId;
        const matchmakingType = game1.matchmakingType ?? MatchmakingType.Quick;

        const sides = [
            { deckId: player1DeckId, playerId: player1Id, opponentDeckId: player2DeckId },
            { deckId: player2DeckId, playerId: player2Id, opponentDeckId: player1DeckId },
        ];

        for (const { deckId, playerId, opponentDeckId } of sides) {
            const stats = statsMap.get(deckId);
            if (!stats) {
                continue;
            }

            const otp = firstPlayerId === playerId;
            const matchResult: GameResult = matchWinnerId === playerId ? 'win' : 'loss';
            const opponentColors = sortedColorsKey(getDeckColors(opponentDeckId));

            // Overall match stats
            if (!stats.overallMatch) {
                stats.overallMatch = emptyStatBlock();
            }
            applyResult(stats.overallMatch, matchResult, otp);

            // Breakdown-level match stats
            const bd = findOrCreateBreakdown(stats, matchmakingType, format, mode, setId);
            if (!bd.matchStats) {
                bd.matchStats = emptyStatBlock();
            }
            if (!bd.matchMatchups) {
                bd.matchMatchups = [];
            }
            if (bd.currentMatchWinStreak == null) {
                bd.currentMatchWinStreak = 0;
            }
            if (bd.longestMatchWinStreak == null) {
                bd.longestMatchWinStreak = 0;
            }

            applyResult(bd.matchStats, matchResult, otp);

            const matchMu = findOrCreateMatchupInArray(bd.matchMatchups, opponentColors);
            applyResult(matchMu, matchResult, otp);

            if (matchResult === 'win') {
                bd.currentMatchWinStreak += 1;
                if (bd.currentMatchWinStreak > bd.longestMatchWinStreak) {
                    bd.longestMatchWinStreak = bd.currentMatchWinStreak;
                }
            } else {
                bd.currentMatchWinStreak = 0;
            }
        }
    }

    // Set updatedAt timestamp
    const now = new Date().toISOString();
    const allStats = Array.from(statsMap.values());
    for (const stats of allStats) {
        stats.updatedAt = now;
    }

    return allStats;
}

async function seedDeckStats(
    db: ReturnType<MongoClient['db']>,
    statsEntities: IDeckStatsEntity[]
): Promise<void> {
    console.log('\n--- Step 4: Seeding deck stats ---');
    const collection = db.collection<IDeckStatsEntity>('deckStats');
    for (const stats of statsEntities) {
        await collection.replaceOne(
            { deckId: stats.deckId },
            stats,
            { upsert: true }
        );
        console.log(
            `  Upserted stats for deck ${stats.deckId}: ` +
            `W${stats.overall.total.wins} / L${stats.overall.total.losses} / D${stats.overall.total.draws}`
        );
    }
    console.log(`  Done. Upserted ${statsEntities.length} deck stats entries.`);
}

async function ensureStatsCollections(db: ReturnType<MongoClient['db']>): Promise<void> {
    console.log('\n--- Step 5: Ensuring stats collections & indexes ---');

    const specs: { name: string; index: Record<string, 1>; key: string }[] = [
        { name: 'dailyGameStats', index: { date: 1 }, key: 'date' },
        { name: 'weeklyGameStats', index: { weekId: 1 }, key: 'weekId' },
        { name: 'setGameStats', index: { setId: 1 }, key: 'setId' },
    ];

    const existing = new Set(
        (await db.listCollections().toArray()).map((c) => c.name)
    );

    for (const spec of specs) {
        if (!existing.has(spec.name)) {
            await db.createCollection(spec.name);
            console.log(`  Created ${spec.name} collection.`);
        } else {
            console.log(`  ${spec.name} already exists.`);
        }
        await db.collection(spec.name).createIndex(spec.index, { unique: true });
        console.log(`  Unique index on { ${spec.key}: 1 } ensured for ${spec.name}.`);
    }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
    const client = new MongoClient(MONGODB_URI);
    console.log('Connecting to MongoDB...');
    await client.connect();

    try {
        const db = client.db(MONGODB_DATABASE_NAME);

        // Step 1: Users
        await seedUsers(db);

        // Step 2: Decks
        const decks = buildDecks();
        await seedDecks(db, decks);

        // Step 3: Game records
        const gameRecords = generateGameRecords();
        await seedGameRecords(db, gameRecords);

        // Step 4: Deck stats derived from game records
        const statsEntities = computeDeckStats(gameRecords, decks);
        await seedDeckStats(db, statsEntities);

        // Step 5: Ensure stats collections (daily / weekly / set) with their unique indexes
        await ensureStatsCollections(db);

        console.log('\nAll done. Dev data seed complete.');
    } finally {
        await client.close();
        console.log('MongoDB connection closed');
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
