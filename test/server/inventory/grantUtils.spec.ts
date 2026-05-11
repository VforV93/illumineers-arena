/**
 * grantUtils.spec.ts
 *
 * Unit tests for grantInventoryItemWithClientAsync. Uses an in-memory
 * FakeDb with $push/$setOnInsert/$unset operator support. No live MongoDB.
 */

import type { FindOneAndUpdateOptions, FindOptions, InsertOneOptions } from 'mongodb';
import { grantInventoryItemWithClientAsync } from '../../../server/cosmetics/grantUtils';
import type { IInventoryGrant, PersistedGrantSource } from '../../../server/cosmetics/InventoryTypes';
import { COLLECTION_NAMES } from '../../../server/services/MongoDBService';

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
                    `E11000 duplicate key on field "${field}" value "${String(doc[field])}"`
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
    ): Promise<Record<string, unknown> | null> {
        const keys = Object.keys(filter);
        let idx = this.docs.findIndex((d) => keys.every((k) => d[k] === filter[k]));

        const isUpsert = opts?.upsert === true;
        const isNewDoc = idx === -1;
        if (isNewDoc && isUpsert) {
            const newDoc: Record<string, unknown> = { ...filter };
            this.docs.push(newDoc);
            idx = this.docs.length - 1;
        }
        if (idx === -1) {
            return Promise.resolve(null);
        }

        const doc = this.docs[idx];

        // $set
        const set = (update['$set'] ?? {}) as Record<string, unknown>;
        for (const [field, val] of Object.entries(set)) {
            doc[field] = val;
        }

        // $setOnInsert — only applied when a new document was created
        if (isNewDoc && isUpsert) {
            const setOnInsert = (update['$setOnInsert'] ?? {}) as Record<string, unknown>;
            for (const [field, val] of Object.entries(setOnInsert)) {
                if (!(field in doc)) {
                    doc[field] = val;
                }
            }
        }

        // $push — append to array field
        const push = (update['$push'] ?? {}) as Record<string, unknown>;
        for (const [field, val] of Object.entries(push)) {
            const arr = (doc[field] as unknown[] | undefined) ?? [];
            arr.push(val);
            doc[field] = arr;
        }

        // $unset
        const unset = (update['$unset'] ?? {}) as Record<string, unknown>;
        for (const field of Object.keys(unset)) {
            // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
            delete doc[field];
        }

        // $inc
        const inc = (update['$inc'] ?? {}) as Record<string, number>;
        for (const [field, delta] of Object.entries(inc)) {
            doc[field] = ((doc[field] as number) ?? 0) + delta;
        }

        this.docs[idx] = doc;
        return Promise.resolve({ ...doc });
    }
}

// ---------------------------------------------------------------------------
// Fake Db — maps real COLLECTION_NAMES strings to FakeCollections
// ---------------------------------------------------------------------------

class FakeDb {
    public grants: FakeCollection;
    public inventories: FakeCollection;
    private collectionMap: Map<string, FakeCollection>;

    public constructor() {
        this.grants = new FakeCollection(['dedupKey']);
        this.inventories = new FakeCollection(['userId']);
        this.collectionMap = new Map<string, FakeCollection>([
            [COLLECTION_NAMES.INV_GRANTS, this.grants],
            [COLLECTION_NAMES.INV_USER_INVENTORIES, this.inventories],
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
// Grant factory
// ---------------------------------------------------------------------------

function makeGrant(
    overrides: Partial<Omit<IInventoryGrant, '_id'>> = {}
): Omit<IInventoryGrant, '_id'> {
    return {
        userId: 'user-1',
        itemKey: 'avatar.common.115_tfc',
        source: 'default',
        context: { role: undefined },
        dedupKey: 'default:user-1:avatar.common.115_tfc',
        createdAt: '2026-05-07T00:00:00.000Z',
        ...overrides,
    };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('grantInventoryItemWithClientAsync', function () {
    let db: FakeDb;
    let client: FakeClient;

    beforeEach(function () {
        db = new FakeDb();
        client = new FakeClient();
    });

    it('GU-1: successful grant — INV_grants entry inserted, INV_userInventories upserted with item', async function () {
        const grant = makeGrant();

        const result = await grantInventoryItemWithClientAsync(asClient(client), asDb(db), grant);

        // The function must return a non-null item
        if (!result) {
            fail('Expected result to be non-null');
            return;
        }
        expect(result.itemKey).toBe('avatar.common.115_tfc');
        expect(result.source).toBe('default');
        expect(result.dedupKey).toBe('default:user-1:avatar.common.115_tfc');

        // One entry in the grants ledger
        expect(db.grants.docs.length).toBe(1);
        expect(db.grants.docs[0].dedupKey).toBe('default:user-1:avatar.common.115_tfc');

        // One inventory doc with one item
        expect(db.inventories.docs.length).toBe(1);
        const invDoc = db.inventories.docs[0];
        const items = invDoc['items'] as unknown[];
        expect(items.length).toBe(1);
        expect(invDoc['userId']).toBe('user-1');
        expect(invDoc['equipped']).toEqual({});
    });

    it('GU-2: idempotent retry — same dedupKey twice, second returns null, ledger has 1 entry, items unchanged', async function () {
        const grant = makeGrant({ dedupKey: 'default:user-1:avatar.common.115_tfc' });

        const first = await grantInventoryItemWithClientAsync(asClient(client), asDb(db), grant);
        const second = await grantInventoryItemWithClientAsync(asClient(client), asDb(db), grant);

        if (!first) {
            fail('Expected first result to be non-null');
            return;
        }
        expect(second).toBeNull();

        // Only 1 entry in the ledger
        expect(db.grants.docs.length).toBe(1);

        // Only 1 item in the inventory
        const invDoc = db.inventories.docs[0];
        if (!invDoc) {
            fail('Expected inventory doc to exist');
            return;
        }
        const items = invDoc['items'] as unknown[];
        expect(items.length).toBe(1);
    });

    it('GU-3: multi-grant aggregation — same user, two different dedupKeys, both succeed', async function () {
        const grant1 = makeGrant({
            itemKey: 'avatar.common.115_tfc',
            dedupKey: 'default:user-1:avatar.common.115_tfc',
        });
        const grant2 = makeGrant({
            itemKey: 'cardback.common.001',
            dedupKey: 'default:user-1:cardback.common.001',
        });

        const r1 = await grantInventoryItemWithClientAsync(asClient(client), asDb(db), grant1);
        const r2 = await grantInventoryItemWithClientAsync(asClient(client), asDb(db), grant2);

        if (!r1 || !r2) {
            fail('Expected both results to be non-null');
            return;
        }

        // Two ledger entries
        expect(db.grants.docs.length).toBe(2);

        // One inventory doc with two items
        expect(db.inventories.docs.length).toBe(1);
        const invDoc = db.inventories.docs[0];
        const items = invDoc['items'] as unknown[];
        expect(items.length).toBe(2);
    });

    it('GU-4: multi-source same-itemKey — same itemKey, different source+dedupKey, both succeed', async function () {
        const grant1 = makeGrant({
            itemKey: 'avatar.common.115_tfc',
            source: 'default',
            dedupKey: 'default:user-1:avatar.common.115_tfc',
        });
        const grant2 = makeGrant({
            itemKey: 'avatar.common.115_tfc',
            source: 'adminGrant',
            dedupKey: 'adminGrant:user-1:avatar.common.115_tfc',
        });

        const r1 = await grantInventoryItemWithClientAsync(asClient(client), asDb(db), grant1);
        const r2 = await grantInventoryItemWithClientAsync(asClient(client), asDb(db), grant2);

        if (!r1 || !r2) {
            fail('Expected both results to be non-null');
            return;
        }

        // Two distinct ledger entries
        expect(db.grants.docs.length).toBe(2);

        // One inventory doc with two items, both sharing the same itemKey
        const invDoc = db.inventories.docs[0];
        if (!invDoc) {
            fail('Expected inventory doc to exist');
            return;
        }
        const items = invDoc['items'] as Record<string, unknown>[];
        expect(items.length).toBe(2);
        expect(items[0].itemKey).toBe('avatar.common.115_tfc');
        expect(items[1].itemKey).toBe('avatar.common.115_tfc');
    });

    it('GU-5: different users isolated — grants for userA and userB produce separate inventory docs', async function () {
        const grantA = makeGrant({
            userId: 'user-A',
            dedupKey: 'default:user-A:avatar.common.115_tfc',
        });
        const grantB = makeGrant({
            userId: 'user-B',
            dedupKey: 'default:user-B:avatar.common.115_tfc',
        });

        await grantInventoryItemWithClientAsync(asClient(client), asDb(db), grantA);
        await grantInventoryItemWithClientAsync(asClient(client), asDb(db), grantB);

        // Two separate inventory docs
        expect(db.inventories.docs.length).toBe(2);

        const invA = db.inventories.docs.find((d) => d['userId'] === 'user-A');
        const invB = db.inventories.docs.find((d) => d['userId'] === 'user-B');

        if (!invA) {
            fail('Expected inventory for user-A to exist');
            return;
        }
        if (!invB) {
            fail('Expected inventory for user-B to exist');
            return;
        }

        expect((invA['items'] as unknown[]).length).toBe(1);
        expect((invB['items'] as unknown[]).length).toBe(1);
    });

    it('GU-rolePerk-throws: passing source "rolePerk" throws with "must never be persisted"', async function () {
        const grant = makeGrant({
            source: 'rolePerk' as unknown as PersistedGrantSource,
            dedupKey: 'rolePerk:user-1:avatar.common.115_tfc',
        });

        await expectAsync(
            grantInventoryItemWithClientAsync(asClient(client), asDb(db), grant)
        ).toBeRejectedWithError(/must never be persisted/);
    });
});
