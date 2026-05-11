/**
 * shopUtils.spec.ts
 *
 * Unit tests for purchaseItemWithClientAsync transactional flow. Uses an
 * in-memory FakeDb. No live MongoDB.
 */

import type { FindOneAndUpdateOptions, FindOptions, InsertOneOptions } from 'mongodb';
import { purchaseItemWithClientAsync, ShopPurchaseError } from '../../../server/cosmetics/shopUtils';
import { COLLECTION_NAMES } from '../../../server/services/MongoDBService';
import { TixDebitReason } from '../../../server/wallet/WalletTypes';
import type { IShopRotation } from '../../../server/cosmetics/ShopTypes';

// ---------------------------------------------------------------------------
// In-memory collection fake
// ---------------------------------------------------------------------------

class FakeCollection {
    public docs: Record<string, unknown>[] = [];
    private uniqueSingleFields: string[];
    private uniqueCompoundKeys: string[][];

    public constructor(uniqueSingleFields: string[] = [], uniqueCompoundKeys: string[][] = []) {
        this.uniqueSingleFields = uniqueSingleFields;
        this.uniqueCompoundKeys = uniqueCompoundKeys;
    }

    public findOne(
        filter: Record<string, unknown>,
        opts?: FindOptions & { sort?: Record<string, 1 | -1> }
    ): Promise<Record<string, unknown> | null> {
        const matches = this.docs.filter((d) => this.matches(d, filter));
        let match: Record<string, unknown> | null = matches[0] ?? null;
        const sort = opts?.sort;
        if (sort && Object.keys(sort).length > 0 && matches.length > 1) {
            const sk = Object.keys(sort)[0];
            const dir = sort[sk as keyof typeof sort] as 1 | -1;
            const mult = dir === -1 ? -1 : 1;
            matches.sort((a, b) => {
                const av = a[sk] as string | number | undefined;
                const bv = b[sk] as string | number | undefined;
                if (av === bv) {
                    return 0;
                }
                if (av === undefined) {
                    return 1;
                }
                if (bv === undefined) {
                    return -1;
                }
                if (typeof av === 'number' && typeof bv === 'number') {
                    return av < bv ? -mult : mult;
                }
                return String(av) < String(bv) ? -mult : mult;
            });
            match = matches[0] ?? null;
        }
        return Promise.resolve(match);
    }

    public countDocuments(
        filter: Record<string, unknown>
    ): Promise<number> {
        return Promise.resolve(this.docs.filter((d) => this.matches(d, filter)).length);
    }

    public insertOne(
        doc: Record<string, unknown>,
        _opts?: InsertOneOptions
    ): Promise<{ insertedId: unknown }> {
        for (const field of this.uniqueSingleFields) {
            if (this.docs.some((d) => d[field] === doc[field] && doc[field] !== undefined)) {
                const err: Error & { code?: number } = new Error(
                    `E11000 duplicate key on field "${field}" value "${String(doc[field])}"`
                );
                err.code = 11000;
                return Promise.reject(err);
            }
        }
        for (const fields of this.uniqueCompoundKeys) {
            if (fields.every((f) => doc[f] !== undefined) && this.docs.some((d) => fields.every((f) => d[f] === doc[f]))) {
                const err: Error & { code?: number } = new Error(
                    `E11000 duplicate compound key (${fields.join(',')})`
                );
                err.code = 11000;
                return Promise.reject(err);
            }
        }
        this.docs.push({ ...doc });
        return Promise.resolve({ insertedId: null });
    }

    public updateOne(
        filter: Record<string, unknown>,
        update: Record<string, unknown>,
        opts?: FindOneAndUpdateOptions & { upsert?: boolean }
    ): Promise<{ matchedCount: number; modifiedCount: number; upsertedCount: number }> {
        let idx = this.docs.findIndex((d) => this.matches(d, filter));
        const isUpsert = opts?.upsert === true;
        if (idx === -1 && isUpsert) {
            const newDoc: Record<string, unknown> = {};
            for (const k of Object.keys(filter)) {
                if (typeof filter[k] !== 'object') {
                    newDoc[k] = filter[k];
                }
            }
            this.docs.push(newDoc);
            idx = this.docs.length - 1;
        }
        if (idx === -1) {
            return Promise.resolve({ matchedCount: 0, modifiedCount: 0, upsertedCount: 0 });
        }
        this.applyUpdate(this.docs[idx], update, filter, isUpsert && idx === this.docs.length - 1);
        return Promise.resolve({ matchedCount: 1, modifiedCount: 1, upsertedCount: 0 });
    }

    public findOneAndUpdate(
        filter: Record<string, unknown>,
        update: Record<string, unknown>,
        opts?: FindOneAndUpdateOptions & { upsert?: boolean; returnDocument?: 'after' | 'before' }
    ): Promise<Record<string, unknown> | null> {
        let idx = this.docs.findIndex((d) => this.matches(d, filter));
        const isUpsert = opts?.upsert === true;
        if (idx === -1 && isUpsert) {
            const newDoc: Record<string, unknown> = {};
            for (const k of Object.keys(filter)) {
                if (typeof filter[k] !== 'object') {
                    newDoc[k] = filter[k];
                }
            }
            this.docs.push(newDoc);
            idx = this.docs.length - 1;
        }
        if (idx === -1) {
            return Promise.resolve(null);
        }
        this.applyUpdate(this.docs[idx], update, filter, isUpsert && idx === this.docs.length - 1);
        return Promise.resolve({ ...this.docs[idx] });
    }

    private matches(doc: Record<string, unknown>, filter: Record<string, unknown>): boolean {
        for (const k of Object.keys(filter)) {
            const fv = filter[k];
            if (k === 'items.itemKey') {
                const items = doc['items'] as Record<string, unknown>[] | undefined;
                if (!items) {
                    return false;
                }
                if (!items.some((i) => i.itemKey === fv)) {
                    return false;
                }
                continue;
            }
            if (typeof fv === 'object' && fv !== null && !Array.isArray(fv)) {
                const ops = fv as Record<string, unknown>;
                const dv = doc[k];
                if ('$lte' in ops && !(typeof dv === 'string' && dv <= (ops['$lte'] as string))) {
                    return false;
                }
                if ('$gt' in ops && !(typeof dv === 'string' && dv > (ops['$gt'] as string))) {
                    return false;
                }
                continue;
            }
            if (doc[k] !== fv) {
                return false;
            }
        }
        return true;
    }

    private applyUpdate(
        doc: Record<string, unknown>,
        update: Record<string, unknown>,
        filter: Record<string, unknown>,
        isInsert: boolean
    ): void {
        const inc = (update['$inc'] ?? {}) as Record<string, number>;
        for (const [field, delta] of Object.entries(inc)) {
            if (field.startsWith('items.$.')) {
                // positional update on items[].fieldName
                const subField = field.slice('items.$.'.length);
                const items = doc['items'] as Record<string, unknown>[] | undefined;
                const matchKey = filter['items.itemKey'];
                if (items && matchKey !== undefined) {
                    const target = items.find((i) => i.itemKey === matchKey);
                    if (target) {
                        target[subField] = ((target[subField] as number) ?? 0) + delta;
                    }
                }
            } else {
                doc[field] = ((doc[field] as number) ?? 0) + delta;
            }
        }
        const set = (update['$set'] ?? {}) as Record<string, unknown>;
        for (const [field, val] of Object.entries(set)) {
            doc[field] = val;
        }
        if (isInsert) {
            const setOnInsert = (update['$setOnInsert'] ?? {}) as Record<string, unknown>;
            for (const [field, val] of Object.entries(setOnInsert)) {
                if (!(field in doc)) {
                    doc[field] = val;
                }
            }
        }
        const push = (update['$push'] ?? {}) as Record<string, unknown>;
        for (const [field, val] of Object.entries(push)) {
            const arr = (doc[field] as unknown[] | undefined) ?? [];
            arr.push(val);
            doc[field] = arr;
        }
    }
}

// ---------------------------------------------------------------------------
// Fake Db
// ---------------------------------------------------------------------------

class FakeDb {
    public rotations = new FakeCollection([], [['rotationId', 'version']]);
    public purchases = new FakeCollection(['dedupKey']);
    public ledger = new FakeCollection(['dedupKey']);
    public wallets = new FakeCollection(['userId']);
    public grants = new FakeCollection(['dedupKey']);
    public inventories = new FakeCollection(['userId']);
    private map: Map<string, FakeCollection>;

    public constructor() {
        this.map = new Map<string, FakeCollection>([
            [COLLECTION_NAMES.SHOP_ROTATIONS, this.rotations],
            [COLLECTION_NAMES.SHOP_PURCHASES, this.purchases],
            [COLLECTION_NAMES.TIX_LEDGER, this.ledger],
            [COLLECTION_NAMES.TIX_WALLETS, this.wallets],
            [COLLECTION_NAMES.INV_GRANTS, this.grants],
            [COLLECTION_NAMES.INV_USER_INVENTORIES, this.inventories],
        ]);
    }

    public collection(name: string): FakeCollection {
        const col = this.map.get(name);
        if (!col) {
            throw new Error(`FakeDb: unknown collection "${name}"`);
        }
        return col;
    }
}

// ---------------------------------------------------------------------------
// Fake Session / Client
// ---------------------------------------------------------------------------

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
// Type cast helpers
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
// Seed helpers
// ---------------------------------------------------------------------------

function seedRotation(db: FakeDb, overrides: Partial<IShopRotation> = {}): IShopRotation {
    const rot: IShopRotation = {
        rotationId: 'rot-1',
        version: 1,
        isActive: true,
        startsAt: '2026-01-01T00:00:00.000Z',
        endsAt: '2099-01-01T00:00:00.000Z',
        segments: { featured: ['it-1'], standard: [], premium: [] },
        items: [
            { itemKey: 'it-1', priceTix: 100, perUserLimit: 1, soldCount: 0 },
            { itemKey: 'it-2', priceTix: 250, perUserLimit: 2, totalLimit: 1, soldCount: 1 },
        ],
        createdAt: '2026-01-01',
        updatedAt: '2026-01-01',
        ...overrides,
    };
    const rotDoc: Record<string, unknown> = { ...rot };
    db.rotations.docs.push(rotDoc);
    return rot;
}

function seedWallet(db: FakeDb, userId: string, balance: number): void {
    db.wallets.docs.push({ userId, tixBalance: balance, updatedAt: '2026-01-01' });
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('purchaseItemWithClientAsync', function () {
    let db: FakeDb;
    let client: FakeClient;
    const NOW = new Date('2026-06-01T00:00:00.000Z');

    beforeEach(function () {
        db = new FakeDb();
        client = new FakeClient();
    });

    it('SU-1: successful purchase debits Tix, grants item, increments soldCount', async function () {
        seedRotation(db);
        seedWallet(db, 'user-1', 200);

        const result = await purchaseItemWithClientAsync(asClient(client), asDb(db), {
            userId: 'user-1',
            rotationId: 'rot-1',
            rotationVersion: 1,
            itemKey: 'it-1',
            expectedPriceTix: 100,
            now: NOW,
        });

        if (!result) {
            fail('expected purchase result');
            return;
        }
        expect(result.userId).toBe('user-1');
        expect(result.priceTix).toBe(100);
        expect(result.itemKey).toBe('it-1');
        expect(result.rotationId).toBe('rot-1');
        expect(result.rotationVersion).toBe(1);
        expect(result.dedupKey).toBe('shopPurchase:rot-1:v1:user-1:it-1');

        // SHOP_purchases has one entry
        expect(db.purchases.docs.length).toBe(1);
        expect(db.purchases.docs[0]['dedupKey']).toBe('shopPurchase:rot-1:v1:user-1:it-1');

        // TIX_LEDGER has one debit entry
        expect(db.ledger.docs.length).toBe(1);
        const ledgerEntry = db.ledger.docs[0];
        expect(ledgerEntry['amount']).toBe(-100);
        expect(ledgerEntry['balanceAfter']).toBe(100);
        expect(ledgerEntry['reason']).toBe(TixDebitReason.ShopPurchase);

        // TIX_WALLETS balance updated
        const wallet = db.wallets.docs[0];
        expect(wallet['tixBalance']).toBe(100);

        // INV_GRANTS has one entry
        expect(db.grants.docs.length).toBe(1);
        expect(db.grants.docs[0]['itemKey']).toBe('it-1');
        expect(db.grants.docs[0]['source']).toBe('shopPurchase');
        expect(db.grants.docs[0]['dedupKey']).toBe('shopPurchaseGrant:rot-1:v1:user-1:it-1');

        // INV_USER_INVENTORIES has item
        expect(db.inventories.docs.length).toBe(1);
        const inventory = db.inventories.docs[0];
        const items = inventory['items'] as Record<string, unknown>[];
        expect(items.length).toBe(1);
        expect(items[0]['itemKey']).toBe('it-1');
        expect(items[0]['source']).toBe('shopPurchase');
        expect(items[0]['dedupKey']).toBe('shopPurchaseGrant:rot-1:v1:user-1:it-1');

        // SHOP_ROTATIONS soldCount incremented to 1
        const rotation = db.rotations.docs[0];
        const rotItems = rotation['items'] as Record<string, unknown>[];
        const purchased = rotItems.find((i) => i['itemKey'] === 'it-1');
        if (!purchased) {
            fail('expected it-1 in rotation items');
            return;
        }
        expect(purchased['soldCount']).toBe(1);
    });

    it('SU-2: idempotent retry — same purchase twice returns null second time, no double-debit', async function () {
        seedRotation(db);
        seedWallet(db, 'user-1', 200);

        const first = await purchaseItemWithClientAsync(asClient(client), asDb(db), {
            userId: 'user-1',
            rotationId: 'rot-1',
            rotationVersion: 1,
            itemKey: 'it-1',
            expectedPriceTix: 100,
            now: NOW,
        });

        // Second call with same params (simulating E11000 on dedupKey)
        const second = await purchaseItemWithClientAsync(asClient(client), asDb(db), {
            userId: 'user-1',
            rotationId: 'rot-1',
            rotationVersion: 1,
            itemKey: 'it-1',
            expectedPriceTix: 100,
            now: NOW,
        });

        if (!first) {
            fail('Expected first result to be non-null');
            return;
        }
        expect(second).toBeNull();

        // Only 1 entry in SHOP_purchases (E11000 dedupKey prevents second)
        expect(db.purchases.docs.length).toBe(1);

        // Only 1 debit in ledger
        expect(db.ledger.docs.length).toBe(1);

        // soldCount remains 1 (only one successful purchase)
        const rotation = db.rotations.docs[0];
        const rotItems = rotation['items'] as Record<string, unknown>[];
        const item = rotItems.find((i) => i['itemKey'] === 'it-1');
        if (!item) {
            fail('expected it-1 in rotation items');
            return;
        }
        expect(item['soldCount']).toBe(1);
    });

    it('SU-3: INSUFFICIENT_BALANCE — throws ShopPurchaseError, nothing written', async function () {
        seedRotation(db);
        seedWallet(db, 'user-1', 50);

        let caughtError: ShopPurchaseError | null = null;
        try {
            await purchaseItemWithClientAsync(asClient(client), asDb(db), {
                userId: 'user-1',
                rotationId: 'rot-1',
                rotationVersion: 1,
                itemKey: 'it-1',
                expectedPriceTix: 100,
                now: NOW,
            });
        } catch (err) {
            if (err instanceof ShopPurchaseError) {
                caughtError = err;
            } else {
                throw err;
            }
        }

        if (!caughtError) {
            fail('Expected ShopPurchaseError to be thrown');
            return;
        }
        expect(caughtError.code).toBe('INSUFFICIENT_BALANCE');

        // Nothing written — transaction rolled back
        expect(db.purchases.docs.length).toBe(0);
        expect(db.ledger.docs.length).toBe(0);
        expect(db.grants.docs.length).toBe(0);
        expect(db.inventories.docs.length).toBe(0);

        // soldCount unchanged
        const rotation = db.rotations.docs[0];
        const rotItems = rotation['items'] as Record<string, unknown>[];
        const item = rotItems.find((i) => i['itemKey'] === 'it-1');
        if (!item) {
            fail('expected it-1 in rotation items');
            return;
        }
        expect(item['soldCount']).toBe(0);
    });

    it('SU-4: ITEM_NOT_IN_ROTATION — throws ShopPurchaseError for unknown item', async function () {
        seedRotation(db);
        seedWallet(db, 'user-1', 999);

        let caughtError: ShopPurchaseError | null = null;
        try {
            await purchaseItemWithClientAsync(asClient(client), asDb(db), {
                userId: 'user-1',
                rotationId: 'rot-1',
                rotationVersion: 1,
                itemKey: 'unknown.item',
                expectedPriceTix: 100,
                now: NOW,
            });
        } catch (err) {
            if (err instanceof ShopPurchaseError) {
                caughtError = err;
            } else {
                throw err;
            }
        }

        if (!caughtError) {
            fail('Expected ShopPurchaseError to be thrown');
            return;
        }
        expect(caughtError.code).toBe('ITEM_NOT_IN_ROTATION');
        expect(db.purchases.docs.length).toBe(0);
    });

    it('SU-5: PRICE_MISMATCH — caller passes wrong expectedPriceTix, balance unchanged', async function () {
        seedRotation(db);
        seedWallet(db, 'user-1', 999);

        let caughtError: ShopPurchaseError | null = null;
        try {
            await purchaseItemWithClientAsync(asClient(client), asDb(db), {
                userId: 'user-1',
                rotationId: 'rot-1',
                rotationVersion: 1,
                itemKey: 'it-1',
                expectedPriceTix: 99, // actual is 100
                now: NOW,
            });
        } catch (err) {
            if (err instanceof ShopPurchaseError) {
                caughtError = err;
            } else {
                throw err;
            }
        }

        if (!caughtError) {
            fail('Expected ShopPurchaseError to be thrown');
            return;
        }
        expect(caughtError.code).toBe('PRICE_MISMATCH');

        // Balance unchanged — nothing debited
        const wallet = db.wallets.docs[0];
        expect(wallet['tixBalance']).toBe(999);
        expect(db.purchases.docs.length).toBe(0);
        expect(db.ledger.docs.length).toBe(0);
    });

    it('SU-6: PER_USER_LIMIT_REACHED — user already has perUserLimit purchases', async function () {
        seedRotation(db);
        seedWallet(db, 'user-1', 999);

        // Seed existing purchase that satisfies per-user limit (perUserLimit=1 for it-1)
        db.purchases.docs.push({
            userId: 'user-1',
            rotationId: 'rot-1',
            rotationVersion: 1,
            itemKey: 'it-1',
            priceTix: 100,
            dedupKey: 'shopPurchase:rot-1:v1:user-1:it-1:prior',
            createdAt: '2026-01-01T00:00:00.000Z',
        });

        let caughtError: ShopPurchaseError | null = null;
        try {
            await purchaseItemWithClientAsync(asClient(client), asDb(db), {
                userId: 'user-1',
                rotationId: 'rot-1',
                rotationVersion: 1,
                itemKey: 'it-1',
                expectedPriceTix: 100,
                now: NOW,
            });
        } catch (err) {
            if (err instanceof ShopPurchaseError) {
                caughtError = err;
            } else {
                throw err;
            }
        }

        if (!caughtError) {
            fail('Expected ShopPurchaseError to be thrown');
            return;
        }
        expect(caughtError.code).toBe('PER_USER_LIMIT_REACHED');
        expect(db.ledger.docs.length).toBe(0);
    });

    it('SU-7: TOTAL_LIMIT_REACHED — item soldCount equals totalLimit', async function () {
        seedRotation(db);
        seedWallet(db, 'user-1', 999);

        let caughtError: ShopPurchaseError | null = null;
        try {
            // it-2 has totalLimit=1, soldCount=1 — already sold out
            await purchaseItemWithClientAsync(asClient(client), asDb(db), {
                userId: 'user-1',
                rotationId: 'rot-1',
                rotationVersion: 1,
                itemKey: 'it-2',
                expectedPriceTix: 250,
                now: NOW,
            });
        } catch (err) {
            if (err instanceof ShopPurchaseError) {
                caughtError = err;
            } else {
                throw err;
            }
        }

        if (!caughtError) {
            fail('Expected ShopPurchaseError to be thrown');
            return;
        }
        expect(caughtError.code).toBe('TOTAL_LIMIT_REACHED');
        expect(db.purchases.docs.length).toBe(0);
    });

    it('SU-8: NO_ACTIVE_ROTATION — rotation window has passed', async function () {
        // Rotation that ended in the past
        seedRotation(db, {
            startsAt: '2020-01-01T00:00:00.000Z',
            endsAt: '2021-01-01T00:00:00.000Z',
        });
        seedWallet(db, 'user-1', 999);

        let caughtError: ShopPurchaseError | null = null;
        try {
            await purchaseItemWithClientAsync(asClient(client), asDb(db), {
                userId: 'user-1',
                rotationId: 'rot-1',
                rotationVersion: 1,
                itemKey: 'it-1',
                expectedPriceTix: 100,
                now: NOW, // NOW is 2026-06-01, rotation ended in 2021
            });
        } catch (err) {
            if (err instanceof ShopPurchaseError) {
                caughtError = err;
            } else {
                throw err;
            }
        }

        if (!caughtError) {
            fail('Expected ShopPurchaseError to be thrown');
            return;
        }
        expect(caughtError.code).toBe('NO_ACTIVE_ROTATION');
        expect(db.purchases.docs.length).toBe(0);
    });

    it('SU-9: NO_ACTIVE_ROTATION — rotation is inactive', async function () {
        seedRotation(db, { isActive: false });
        seedWallet(db, 'user-1', 999);

        let caughtError: ShopPurchaseError | null = null;
        try {
            await purchaseItemWithClientAsync(asClient(client), asDb(db), {
                userId: 'user-1',
                rotationId: 'rot-1',
                rotationVersion: 1,
                itemKey: 'it-1',
                expectedPriceTix: 100,
                now: NOW,
            });
        } catch (err) {
            if (err instanceof ShopPurchaseError) {
                caughtError = err;
            } else {
                throw err;
            }
        }

        if (!caughtError) {
            fail('Expected ShopPurchaseError to be thrown');
            return;
        }
        expect(caughtError.code).toBe('NO_ACTIVE_ROTATION');
        expect(db.purchases.docs.length).toBe(0);
    });
});
