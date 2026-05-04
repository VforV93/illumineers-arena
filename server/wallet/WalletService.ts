import type { getMongoDbServiceAsync } from '../services/MongoDBService';
import type { TixRewardReason } from './WalletTypes';
import { type ITixLedgerEntry, type IUserWalletEntity } from './WalletTypes';

type MongoService = NonNullable<Awaited<ReturnType<typeof getMongoDbServiceAsync>>>;

export async function creditTixAsync(
    userId: string,
    amount: number,
    reason: TixRewardReason,
    dedupKey: string,
    extra: {
        seasonId?: string;
        weekId?: string;
        gameId?: string;
        objectiveId?: string;
        snapshot?: {
            tier: number;
            subTier: number | null;
            gamesPlayed: number;
            multiplier: number;
        };
        metadata?: Record<string, unknown>;
    },
    mongoService: MongoService
): Promise<IUserWalletEntity | null> {
    const wallet = await mongoService.getWalletAsync(userId);
    const currentBalance = wallet?.tixBalance ?? 0;
    const balanceAfter = currentBalance + amount;

    const entry: Omit<ITixLedgerEntry, '_id'> = {
        userId,
        amount,
        balanceAfter,
        reason,
        dedupKey,
        seasonId: extra.seasonId,
        weekId: extra.weekId,
        gameId: extra.gameId,
        objectiveId: extra.objectiveId,
        snapshot: extra.snapshot,
        metadata: extra.metadata,
        createdAt: new Date().toISOString(),
    };

    const inserted = await mongoService.insertLedgerEntryAsync(entry);
    if (!inserted) {
        // dedupKey already exists — already granted
        return null;
    }

    return mongoService.incrementWalletBalanceAsync(userId, amount);
}

export async function getWalletAsync(
    userId: string,
    mongoService: MongoService
): Promise<IUserWalletEntity> {
    const wallet = await mongoService.getWalletAsync(userId);
    if (!wallet) {
        return { userId, tixBalance: 0, updatedAt: new Date().toISOString() };
    }
    return wallet;
}

export function getTixLedgerAsync(
    userId: string,
    mongoService: MongoService,
    limit?: number
): Promise<ITixLedgerEntry[]> {
    return mongoService.getLedgerEntriesAsync(userId, limit);
}
