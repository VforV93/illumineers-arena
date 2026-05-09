/**
 * WalletUtils.spec.ts
 *
 * Unit tests for creditTixWithClientAsync and debitTixWithClientAsync.
 *
 * Uses lightweight in-memory fakes for MongoClient / Db so that tests run
 * without a live MongoDB instance. The fake session's withTransaction:
 *   - runs the callback
 *   - if the callback throws, propagates the error (simulating transaction abort)
 *   - if a dedupKey collision is requested, throws an E11000-shaped error
 *
 * Test IDs: WU-C1/WU-C2 (credit), WU-1 through WU-5 (debit).
 */

import type { FindOneAndUpdateOptions, FindOptions, InsertOneOptions } from 'mongodb';
import {
    creditTixWithClientAsync,
    debitTixWithClientAsync,
    InsufficientTixBalanceError,
} from '../../../server/wallet/WalletUtils';
import type { ITixLedgerEntry } from '../../../server/wallet/WalletTypes';
import { TixRewardReason, TixDebitReason } from '../../../server/wallet/WalletTypes';
import { COLLECTION_NAMES } from '../../../server/services/MongoDBService';

// ---------------------------------------------------------------------------
// Document shapes
// ---------------------------------------------------------------------------

interface WalletDoc {
    userId: string;
    tixBalance: number;
    updatedAt: string;
    [key: string]: unknown;
}

interface LedgerDoc {
    userId: string;
    amount: number;
    balanceAfter: number;
    reason: string;
    dedupKey: string;
    createdAt: string;
    [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// In-memory collection fake
// ---------------------------------------------------------------------------

class FakeCollection {
    public docs: Record<string, unknown>[] = [];
    private uniqueFields: string[];

    public constructor(uniqueFields: string[] = []) {
        this.uniqueFields = uniqueFields;
    }

    public findOne(
        filter: Record<string, unknown>,
        _opts?: FindOptions
    ): Promise<Record<string, unknown> | null> {
        const keys = Object.keys(filter);
        const match =
            this.docs.find((d) => keys.every((k) => d[k] === filter[k])) ?? null;
        return Promise.resolve(match);
    }

    public insertOne(
        doc: Record<string, unknown>,
        _opts?: InsertOneOptions
    ): Promise<{ insertedId: unknown }> {
        for (const field of this.uniqueFields) {
            if (this.docs.some((d) => d[field] === doc[field])) {
                const err: Error & { code?: number } = new Error(
                    `E11000 duplicate key on field "${field}" value "${doc[field]}"`
                );
                err.code = 11000;
                return Promise.reject(err);
            }
        }
        this.docs.push({ ...doc });
        return Promise.resolve({ insertedId: null });
    }

    public findOneAndUpdate(
        filter: Record<string, unknown>,
        update: Record<string, unknown>,
        opts?: FindOneAndUpdateOptions
    ): Promise<Record<string, unknown> | null> {
        const keys = Object.keys(filter);
        let idx = this.docs.findIndex((d) => keys.every((k) => d[k] === filter[k]));

        if (idx === -1 && opts?.upsert) {
            const newDoc: Record<string, unknown> = { ...filter };
            this.docs.push(newDoc);
            idx = this.docs.length - 1;
        }

        if (idx === -1) {
            return Promise.resolve(null);
        }

        const doc = this.docs[idx];

        // Apply $inc
        const inc = (update['$inc'] ?? {}) as Record<string, number>;
        for (const [field, delta] of Object.entries(inc)) {
            doc[field] = ((doc[field] as number) ?? 0) + delta;
        }

        // Apply $set
        const set = (update['$set'] ?? {}) as Record<string, unknown>;
        for (const [field, val] of Object.entries(set)) {
            doc[field] = val;
        }

        // $setOnInsert fields were already handled by copying filter on upsert
        this.docs[idx] = doc;

        return Promise.resolve({ ...doc });
    }
}

// ---------------------------------------------------------------------------
// Fake Db — maps real COLLECTION_NAMES strings to FakeCollections
// ---------------------------------------------------------------------------

class FakeDb {
    public wallets: FakeCollection;
    public ledger: FakeCollection;
    private collectionMap: Map<string, FakeCollection>;

    public constructor() {
        // Unique index: wallets keyed by userId, ledger keyed by dedupKey
        this.wallets = new FakeCollection(['userId']);
        this.ledger = new FakeCollection(['dedupKey']);

        this.collectionMap = new Map<string, FakeCollection>([
            [COLLECTION_NAMES.TIX_WALLETS, this.wallets],
            [COLLECTION_NAMES.TIX_LEDGER, this.ledger],
        ]);
    }

    public collection(name: string): FakeCollection {
        const col = this.collectionMap.get(name);
        if (!col) {
            throw new Error(`FakeDb: unknown collection "${name}"`);
        }
        return col;
    }
}

// ---------------------------------------------------------------------------
// Fake Session / Client
// ---------------------------------------------------------------------------

/**
 * Runs the callback immediately. If it throws, the error propagates —
 * simulating MongoDB transaction abort/rollback.
 */
class FakeSession {
    public async withTransaction(fn: () => Promise<void>): Promise<void> {
        await fn();
    }

    public endSession(): Promise<void> {
        return Promise.resolve();
    }
}

class FakeClient {
    public startSession(): FakeSession {
        return new FakeSession();
    }
}

// ---------------------------------------------------------------------------
// Entry factories
// ---------------------------------------------------------------------------

function makeCreditEntry(
    overrides: Partial<Omit<ITixLedgerEntry, '_id' | 'balanceAfter'>> = {}
): Omit<ITixLedgerEntry, '_id' | 'balanceAfter'> {
    return {
        userId: 'user-1',
        amount: 500,
        reason: TixRewardReason.WeeklyRankReward,
        dedupKey: 'dedup-credit-1',
        createdAt: new Date().toISOString(),
        ...overrides,
    };
}

function makeDebitEntry(
    overrides: Partial<Omit<ITixLedgerEntry, '_id' | 'balanceAfter'>> = {}
): Omit<ITixLedgerEntry, '_id' | 'balanceAfter'> {
    return {
        userId: 'user-1',
        amount: -250,
        reason: TixDebitReason.ShopPurchase,
        dedupKey: 'dedup-debit-1',
        createdAt: new Date().toISOString(),
        ...overrides,
    };
}

// ---------------------------------------------------------------------------
// Type cast helpers to avoid writing the full cast on every call
// ---------------------------------------------------------------------------
type MC = import('mongodb').MongoClient;
type MDb = import('mongodb').Db;

function asClient(c: FakeClient): MC {
    return c as unknown as MC;
}

function asDb(d: FakeDb): MDb {
    return d as unknown as MDb;
}

// ---------------------------------------------------------------------------
// creditTixWithClientAsync — smoke tests (WU-C1, WU-C2)
// ---------------------------------------------------------------------------

describe('creditTixWithClientAsync', function () {
    let db: FakeDb;
    let client: FakeClient;

    beforeEach(function () {
        db = new FakeDb();
        client = new FakeClient();
    });

    it('WU-C1: credits tix — creates wallet with correct balanceAfter and returns wallet entity', async function () {
        const entry = makeCreditEntry({ userId: 'user-1', amount: 1000, dedupKey: 'c-dedup-1' });

        const result = await creditTixWithClientAsync(asClient(client), asDb(db), entry);

        expect(result).not.toBeNull();
        expect(result?.tixBalance).toBe(1000);
        expect(result?.userId).toBe('user-1');

        const ledgerDocs = db.ledger.docs;
        expect(ledgerDocs.length).toBe(1);
        expect(ledgerDocs[0].balanceAfter).toBe(1000);
        expect(ledgerDocs[0].dedupKey).toBe('c-dedup-1');
    });

    it('WU-C2: idempotent — second call with same dedupKey returns null, no duplicate ledger entry', async function () {
        const entry = makeCreditEntry({ userId: 'user-1', amount: 500, dedupKey: 'c-dedup-idem' });

        const first = await creditTixWithClientAsync(asClient(client), asDb(db), entry);
        const second = await creditTixWithClientAsync(asClient(client), asDb(db), entry);

        expect(first).not.toBeNull();
        expect(second).toBeNull();
        expect(db.ledger.docs.length).toBe(1);
        expect(db.wallets.docs[0].tixBalance).toBe(500);
    });
});

// ---------------------------------------------------------------------------
// debitTixWithClientAsync — tests WU-1 through WU-5
// ---------------------------------------------------------------------------

describe('debitTixWithClientAsync', function () {
    let db: FakeDb;
    let client: FakeClient;

    beforeEach(function () {
        db = new FakeDb();
        client = new FakeClient();
    });

    /** Seeds the wallet by running a credit so we have a known starting balance. */
    async function seedWallet(userId: string, balance: number): Promise<void> {
        await creditTixWithClientAsync(
            asClient(client),
            asDb(db),
            makeCreditEntry({ userId, amount: balance, dedupKey: `seed-${userId}-${balance}` })
        );
    }

    // ─────────────────────────────────────────────
    // WU-1: Successful debit
    // ─────────────────────────────────────────────
    it('WU-1: debits tix — ledger entry has correct balanceAfter, wallet balance decremented', async function () {
        await seedWallet('user-1', 1000);

        const entry = makeDebitEntry({ userId: 'user-1', amount: -250, dedupKey: 'debit-success-1' });
        const result = await debitTixWithClientAsync(asClient(client), asDb(db), entry);

        expect(result).not.toBeNull();
        expect(result?.tixBalance).toBe(750);
        expect(result?.userId).toBe('user-1');

        const debitLedger = db.ledger.docs.find((d) => d.dedupKey === 'debit-success-1');
        expect(debitLedger).toBeDefined();
        expect(debitLedger?.balanceAfter).toBe(750);
        expect(debitLedger?.amount).toBe(-250);
    });

    // ─────────────────────────────────────────────
    // WU-2: Idempotent retry via dedupKey
    // ─────────────────────────────────────────────
    it('WU-2: idempotent — second call with same dedupKey returns null, balance unchanged, no duplicate ledger', async function () {
        await seedWallet('user-1', 1000);

        const entry = makeDebitEntry({ userId: 'user-1', amount: -300, dedupKey: 'debit-idem-1' });

        const first = await debitTixWithClientAsync(asClient(client), asDb(db), entry);
        const second = await debitTixWithClientAsync(asClient(client), asDb(db), entry);

        expect(first).not.toBeNull();
        expect(first?.tixBalance).toBe(700);

        expect(second).toBeNull();

        const wallet = db.wallets.docs.find((d) => d.userId === 'user-1');
        expect(wallet?.tixBalance).toBe(700);

        const debitEntries = db.ledger.docs.filter((d) => d.dedupKey === 'debit-idem-1');
        expect(debitEntries.length).toBe(1);
    });

    // ─────────────────────────────────────────────
    // WU-3: Non-negative amount throws before any DB write
    // ─────────────────────────────────────────────
    it('WU-3a: amount=0 throws before any DB write', async function () {
        const entry = makeDebitEntry({ userId: 'user-1', amount: 0, dedupKey: 'debit-zero' });

        let thrown: Error | null = null;
        try {
            await debitTixWithClientAsync(asClient(client), asDb(db), entry);
        } catch (err) {
            thrown = err as Error;
        }

        expect(thrown).not.toBeNull();
        expect(thrown?.message).toContain('negative amount');
        expect(db.ledger.docs.length).toBe(0);
        expect(db.wallets.docs.length).toBe(0);
    });

    it('WU-3b: amount=50 (positive) throws before any DB write', async function () {
        const entry = makeDebitEntry({ userId: 'user-1', amount: 50, dedupKey: 'debit-positive' });

        let thrown: Error | null = null;
        try {
            await debitTixWithClientAsync(asClient(client), asDb(db), entry);
        } catch (err) {
            thrown = err as Error;
        }

        expect(thrown).not.toBeNull();
        expect(thrown?.message).toContain('negative amount');
        expect(db.ledger.docs.length).toBe(0);
        expect(db.wallets.docs.length).toBe(0);
    });

    // ─────────────────────────────────────────────
    // WU-4: Insufficient balance
    // ─────────────────────────────────────────────
    it('WU-4: throws InsufficientTixBalanceError when balance would go negative — no ledger entry, balance unchanged', async function () {
        await seedWallet('user-1', 100);

        const entry = makeDebitEntry({ userId: 'user-1', amount: -250, dedupKey: 'debit-insuf-1' });

        let thrown: Error | null = null;
        try {
            await debitTixWithClientAsync(asClient(client), asDb(db), entry);
        } catch (err) {
            thrown = err as Error;
        }

        expect(thrown).not.toBeNull();
        expect(thrown instanceof InsufficientTixBalanceError).toBe(true);

        const insuffErr = thrown as InsufficientTixBalanceError;
        expect(insuffErr.userId).toBe('user-1');
        expect(insuffErr.currentBalance).toBe(100);
        expect(insuffErr.requestedDebit).toBe(250);

        // Wallet balance unchanged (transaction aborted)
        const wallet = db.wallets.docs.find((d) => d.userId === 'user-1');
        expect(wallet?.tixBalance).toBe(100);

        // No debit ledger entry
        const debitEntries = db.ledger.docs.filter((d) => d.dedupKey === 'debit-insuf-1');
        expect(debitEntries.length).toBe(0);
    });

    // ─────────────────────────────────────────────
    // WU-5: Mixed credit + debit balance correctness
    // ─────────────────────────────────────────────
    it('WU-5: credit 500, debit -200, debit -100 yields balance=200 with correct per-entry balanceAfter', async function () {
        await creditTixWithClientAsync(
            asClient(client),
            asDb(db),
            makeCreditEntry({ userId: 'user-1', amount: 500, dedupKey: 'mix-credit-1' })
        );

        await debitTixWithClientAsync(
            asClient(client),
            asDb(db),
            makeDebitEntry({ userId: 'user-1', amount: -200, dedupKey: 'mix-debit-1' })
        );

        const lastResult = await debitTixWithClientAsync(
            asClient(client),
            asDb(db),
            makeDebitEntry({ userId: 'user-1', amount: -100, dedupKey: 'mix-debit-2' })
        );

        expect(lastResult?.tixBalance).toBe(200);

        const wallet = db.wallets.docs.find((d) => d.userId === 'user-1');
        expect(wallet?.tixBalance).toBe(200);

        expect(db.ledger.docs.length).toBe(3);

        const credit = db.ledger.docs.find((d) => d.dedupKey === 'mix-credit-1');
        const debit1 = db.ledger.docs.find((d) => d.dedupKey === 'mix-debit-1');
        const debit2 = db.ledger.docs.find((d) => d.dedupKey === 'mix-debit-2');

        expect(credit?.balanceAfter).toBe(500);
        expect(debit1?.balanceAfter).toBe(300);
        expect(debit2?.balanceAfter).toBe(200);
    });
});
