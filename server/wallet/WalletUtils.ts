import type { MongoClient } from 'mongodb';
import { type Db } from 'mongodb';
import { COLLECTION_NAMES } from '../services/MongoDBService';
import type { ITixLedgerEntry, IUserWalletEntity } from './WalletTypes';

/**
 * Credits Tix to a user wallet within a single MongoDB transaction.
 *
 * Reads the current balance, inserts the ledger entry, and increments the
 * wallet balance atomically. Returns the updated wallet document, or null if
 * the dedupKey already exists (duplicate/idempotent call).
 */
export async function creditTixWithClientAsync(
    client: MongoClient,
    db: Db,
    entry: Omit<ITixLedgerEntry, '_id' | 'balanceAfter'>
): Promise<IUserWalletEntity | null> {
    const session = client.startSession();
    let walletResult: IUserWalletEntity | null = null;

    try {
        await session.withTransaction(async () => {
            const { userId, amount } = entry;
            const now = new Date().toISOString();

            // 1. Read the current wallet balance inside the transaction
            const walletDoc = await db
                .collection(COLLECTION_NAMES.TIX_WALLETS)
                .findOne({ userId }, { session });

            const currentBalance = (walletDoc as { tixBalance?: number } | null)?.tixBalance ?? 0;

            // 2. Compute balanceAfter
            const balanceAfter = currentBalance + amount;

            // 3. Insert ledger entry (will throw E11000 if dedupKey already exists)
            await db.collection(COLLECTION_NAMES.TIX_LEDGER).insertOne(
                { ...entry, balanceAfter } as unknown as Record<string, unknown>,
                { session }
            );

            // 4. Upsert wallet and capture updated doc
            const updated = await db
                .collection(COLLECTION_NAMES.TIX_WALLETS)
                .findOneAndUpdate(
                    { userId },
                    {
                        $inc: { tixBalance: amount },
                        $set: { updatedAt: now },
                        $setOnInsert: { userId },
                    },
                    { upsert: true, returnDocument: 'after', session }
                );

            if (updated) {
                const { _id, ...rest } = updated as Record<string, unknown>;
                void _id;
                walletResult = rest as unknown as IUserWalletEntity;
            }
        });

        return walletResult;
    } catch (err: unknown) {
        // E11000: dedupKey already exists — this is the idempotent path
        if (
            typeof err === 'object' &&
            err !== null &&
            'code' in err &&
            (err as Record<string, unknown>).code === 11000
        ) {
            return null;
        }
        throw err;
    } finally {
        await session.endSession();
    }
}
