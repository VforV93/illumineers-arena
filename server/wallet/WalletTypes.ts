export enum TixRewardReason {
    WeeklyRankReward = 'weeklyRankReward',
    SeasonEndReward = 'seasonEndReward',
    DailyObjective = 'dailyObjective',   // reserved for future
    WeeklyObjective = 'weeklyObjective',  // reserved for future
    AdminGrant = 'adminGrant',
}

export enum TixDebitReason {
    ShopPurchase = 'shopPurchase',
}

export interface ITixLedgerEntry {
    _id?: string;
    userId: string;
    amount: number;           // positive = credit; negative = debit
    balanceAfter: number;     // wallet balance after this entry
    reason: TixRewardReason | TixDebitReason;
    dedupKey: string;         // unique — prevents double-grants
    seasonId?: string;        // e.g. "set12:v1"
    weekId?: string;          // e.g. "2026-W18"
    gameId?: string;          // reserved for future per-game grants
    objectiveId?: string;     // reserved for future objective grants
    snapshot?: {
        tier: string;
        subTier: number | null;
        gamesPlayed: number;
        multiplier: number;
        miTopPercent?: number;   // matched bucket (5 | 10 | 25 | 50); absent for non-MI or fallback MI
        miRank?: number;         // rank position among MI players (1 = highest MMR)
        miTotal?: number;        // total MI player count for this ranking key
        modeMultiplier?: number;   // present only when != 1.0 (i.e. only for Bo3 grants)
    };
    metadata?: Record<string, unknown>;
    createdAt: string;        // ISO timestamp
}

export interface IUserWalletEntity {
    userId: string;
    tixBalance: number;
    updatedAt: string;
}
