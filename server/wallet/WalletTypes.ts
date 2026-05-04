export enum TixRewardReason {
    WeeklyRankReward = 'weeklyRankReward',
    SeasonEndReward = 'seasonEndReward',
    DailyObjective = 'dailyObjective',   // reserved for future
    WeeklyObjective = 'weeklyObjective',  // reserved for future
    AdminGrant = 'adminGrant',
}

export interface ITixLedgerEntry {
    _id?: string;
    userId: string;
    amount: number;           // positive = credit; negative = debit (future)
    balanceAfter: number;     // wallet balance after this entry
    reason: TixRewardReason;
    dedupKey: string;         // unique — prevents double-grants
    seasonId?: string;        // e.g. "set12:v1"
    weekId?: string;          // e.g. "2026-W18"
    gameId?: string;          // reserved for future per-game grants
    objectiveId?: string;     // reserved for future objective grants
    metadata?: Record<string, unknown>;
    createdAt: string;        // ISO timestamp
}

export interface IUserWalletEntity {
    userId: string;
    tixBalance: number;
    updatedAt: string;
}
