import sinon from 'sinon';

import type {
    IKofiWebhookDbService,
    KofiWebhookPayload,
} from '../../server/services/KofiWebhookService';
import { handleKofiWebhook } from '../../server/services/KofiWebhookService';
import { logger } from '../../server/logger';
import { Role, RoleSource } from '../../server/utils/RoleUtils';
import type { IUserProfileDataEntity } from '../../server/services/MongoDBInterfaces';

/**
 * Lightweight in-memory fake of the narrow MongoDB surface the Ko-fi webhook
 * handler depends on. Every call is recorded on a public `calls` field so
 * tests can assert on arguments without reaching for sinon stubs on every slot.
 */
class FakeKofiDb implements IKofiWebhookDbService {
    public users: IUserProfileDataEntity[] = [];
    public processedTxIds = new Set<string>();
    public unmatchedWebhooks: Record<string, unknown>[] = [];

    public calls = {
        findUserByKofiEmail: [] as string[],
        updateUserProfile: [] as { userId: string; updates: Partial<IUserProfileDataEntity> }[],
        saveUnmatched: [] as Record<string, unknown>[],
        isProcessed: [] as string[],
        markProcessed: [] as { txId: string; metadata: { type?: string; email?: string; tierName?: string | null } }[],
    };

    public findUserByKofiEmailAsync(email: string): Promise<IUserProfileDataEntity | null> {
        this.calls.findUserByKofiEmail.push(email);
        const match = this.users.find((u) => u.kofiData?.kofiEmail === email) ?? null;
        return Promise.resolve(match);
    }

    public updateUserProfileAsync(
        userId: string,
        updates: Partial<IUserProfileDataEntity>
    ): Promise<unknown> {
        this.calls.updateUserProfile.push({ userId, updates });
        const idx = this.users.findIndex((u) => u.id === userId);
        if (idx !== -1) {
            const merged: IUserProfileDataEntity = { ...this.users[idx], ...updates };
            this.users[idx] = merged;
        }
        return Promise.resolve({ modifiedCount: idx !== -1 ? 1 : 0 });
    }

    public saveUnmatchedKofiWebhookAsync(data: Record<string, unknown>): Promise<void> {
        this.calls.saveUnmatched.push(data);
        this.unmatchedWebhooks.push(data);
        return Promise.resolve();
    }

    public isKofiWebhookProcessedAsync(kofiTransactionId: string): Promise<boolean> {
        this.calls.isProcessed.push(kofiTransactionId);
        return Promise.resolve(this.processedTxIds.has(kofiTransactionId));
    }

    public markKofiWebhookProcessedAsync(
        kofiTransactionId: string,
        metadata: { type?: string; email?: string; tierName?: string | null }
    ): Promise<boolean> {
        this.calls.markProcessed.push({ txId: kofiTransactionId, metadata });
        if (this.processedTxIds.has(kofiTransactionId)) {
            return Promise.resolve(false);
        }
        this.processedTxIds.add(kofiTransactionId);
        return Promise.resolve(true);
    }
}

/**
 * Factory for a baseline user document. Tests override only what they care
 * about — all other fields are kept at sensible defaults.
 */
function makeUser(overrides: Partial<IUserProfileDataEntity> = {}): IUserProfileDataEntity {
    const base: IUserProfileDataEntity = {
        id: 'user-1',
        username: 'testuser',
        email: 'user@example.com',
        createdAt: '2025-01-01T00:00:00.000Z',
        lastLogin: '2025-01-01T00:00:00.000Z',
        showWelcomeMessage: false,
        role: Role.Common,
        roleSource: RoleSource.Default,
        roleProtected: false,
    };
    return { ...base, ...overrides };
}

/**
 * Builds a parsed Ko-fi payload. Sensible subscription-payment defaults;
 * tests override what matters for the scenario at hand.
 */
function makePayload(overrides: Partial<KofiWebhookPayload> = {}): KofiWebhookPayload {
    return {
        type: 'Subscription',
        is_subscription_payment: true,
        is_first_subscription_payment: true,
        email: 'user@example.com',
        tier_name: 'Legendary',
        kofi_transaction_id: 'tx-001',
        ...overrides,
    };
}

describe('KofiWebhookService - handleKofiWebhook', function() {
    let db: FakeKofiDb;
    let loggerInfoStub: sinon.SinonStub;
    let loggerWarnStub: sinon.SinonStub;
    let loggerErrorStub: sinon.SinonStub;
    let fixedNow: Date;

    beforeEach(function() {
        db = new FakeKofiDb();
        // Silence the production logger in tests; individual tests can assert
        // on these stubs when they need to check warn/error output.
        loggerInfoStub = sinon.stub(logger, 'info');
        loggerWarnStub = sinon.stub(logger, 'warn');
        loggerErrorStub = sinon.stub(logger, 'error');
        fixedNow = new Date('2026-04-10T12:00:00.000Z');
    });

    afterEach(function() {
        loggerInfoStub.restore();
        loggerWarnStub.restore();
        loggerErrorStub.restore();
    });

    const clock = () => fixedNow;

    // ─────────────────────────────────────────────
    // Subscription payment — happy path
    // ─────────────────────────────────────────────
    describe('subscription payment', function() {
        it('sets role to Legendary, activates kofiData, and marks transaction processed', async function() {
            db.users.push(makeUser({ kofiData: { kofiEmail: 'user@example.com', isActive: false } }));

            const result = await handleKofiWebhook(
                makePayload({ tier_name: 'Legendary', kofi_transaction_id: 'tx-legendary' }),
                db,
                clock
            );

            expect(result.status).toBe('ok');
            expect(db.calls.updateUserProfile.length).toBe(1);

            const update = db.calls.updateUserProfile[0].updates;
            expect(update.role).toBe(Role.Legendary);
            expect(update.roleSource).toBe(RoleSource.Kofi);
            expect(update.roleUpdatedAt).toBe(fixedNow.toISOString());
            expect(update.kofiData).toEqual(jasmine.objectContaining({
                kofiEmail: 'user@example.com',
                tierName: 'Legendary',
                isActive: true,
                lastPaymentAt: fixedNow.toISOString(),
                kofiTransactionId: 'tx-legendary',
            }));

            expect(db.processedTxIds.has('tx-legendary')).toBe(true);
            expect(db.calls.markProcessed.length).toBe(1);
            expect(db.calls.markProcessed[0].metadata).toEqual({
                type: 'Subscription',
                email: 'user@example.com',
                tierName: 'Legendary',
            });
        });

        it('sets role to Enchanted for the "Enchanted" tier', async function() {
            db.users.push(makeUser({ kofiData: { kofiEmail: 'user@example.com', isActive: false } }));

            const result = await handleKofiWebhook(
                makePayload({ tier_name: 'Enchanted', kofi_transaction_id: 'tx-ench' }),
                db,
                clock
            );

            expect(result.status).toBe('ok');
            expect(db.calls.updateUserProfile[0].updates.role).toBe(Role.Enchanted);
        });

        it('handles a renewal (is_first_subscription_payment=false) the same as a first payment', async function() {
            db.users.push(makeUser({
                role: Role.Legendary,
                roleSource: RoleSource.Kofi,
                kofiData: { kofiEmail: 'user@example.com', tierName: 'Legendary', isActive: true, lastPaymentAt: '2026-03-10T12:00:00.000Z' },
            }));

            const result = await handleKofiWebhook(
                makePayload({
                    is_first_subscription_payment: false,
                    tier_name: 'Legendary',
                    kofi_transaction_id: 'tx-renewal',
                }),
                db,
                clock
            );

            expect(result.status).toBe('ok');
            const update = db.calls.updateUserProfile[0].updates;
            expect(update.role).toBe(Role.Legendary);
            expect(update.kofiData?.lastPaymentAt).toBe(fixedNow.toISOString());
            expect(update.kofiData?.isActive).toBe(true);
        });

        it('falls back to Role.Common with a warn log when the tier name is unknown', async function() {
            db.users.push(makeUser({ kofiData: { kofiEmail: 'user@example.com', isActive: false } }));

            const result = await handleKofiWebhook(
                makePayload({ tier_name: 'MysteryTier', kofi_transaction_id: 'tx-unknown' }),
                db,
                clock
            );

            expect(result.status).toBe('ok');
            expect(db.calls.updateUserProfile[0].updates.role).toBe(Role.Common);
            expect(loggerWarnStub.called).toBe(true);
            expect(loggerWarnStub.firstCall.args[1]).toEqual(
                jasmine.objectContaining({ tierName: 'MysteryTier' })
            );
        });

        it('stores the webhook in the unmatched queue when no user has linked that email yet', async function() {
            const result = await handleKofiWebhook(
                makePayload({ email: 'orphan@example.com', kofi_transaction_id: 'tx-orphan' }),
                db,
                clock
            );

            expect(result.status).toBe('stored_for_linking');
            expect(db.unmatchedWebhooks.length).toBe(1);
            expect(db.unmatchedWebhooks[0]).toEqual(
                jasmine.objectContaining({ kofi_transaction_id: 'tx-orphan', email: 'orphan@example.com' })
            );
            expect(db.calls.updateUserProfile.length).toBe(0);
            // Still marked as processed so a Ko-fi retry does not re-store it.
            expect(db.processedTxIds.has('tx-orphan')).toBe(true);
        });
    });

    // ─────────────────────────────────────────────
    // Subscription cancellation
    // ─────────────────────────────────────────────
    describe('subscription cancellation', function() {
        it('sets kofiData.isActive=false and a 30-day grace period from last payment', async function() {
            db.users.push(makeUser({
                role: Role.Legendary,
                roleSource: RoleSource.Kofi,
                kofiData: {
                    kofiEmail: 'user@example.com',
                    tierName: 'Legendary',
                    isActive: true,
                    lastPaymentAt: '2026-04-01T00:00:00.000Z',
                },
            }));

            const result = await handleKofiWebhook(
                makePayload({
                    is_subscription_payment: false,
                    kofi_transaction_id: 'tx-cancel',
                }),
                db,
                clock
            );

            expect(result.status).toBe('cancellation_processed');
            const update = db.calls.updateUserProfile[0].updates;
            expect(update.kofiData?.isActive).toBe(false);
            expect(update.kofiData?.expiresAt).toBe('2026-05-01T00:00:00.000Z');
            // role must NOT be touched on cancellation — it is downgraded later at login
            // by UserFactory.checkKofiExpiryAsync when expiresAt has passed.
            expect(update.role).toBeUndefined();
            expect(update.roleSource).toBeUndefined();
        });

        it('uses now() as the grace-period anchor when the user has no prior lastPaymentAt', async function() {
            db.users.push(makeUser({
                kofiData: { kofiEmail: 'user@example.com', isActive: true },
            }));

            const result = await handleKofiWebhook(
                makePayload({ is_subscription_payment: false, kofi_transaction_id: 'tx-cancel-no-prior' }),
                db,
                clock
            );

            expect(result.status).toBe('cancellation_processed');
            const expires = db.calls.updateUserProfile[0].updates.kofiData?.expiresAt;
            const expected = new Date(fixedNow.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
            expect(expires).toBe(expected);
        });

        it('acknowledges a cancellation for an unknown email without mutating state', async function() {
            const result = await handleKofiWebhook(
                makePayload({
                    is_subscription_payment: false,
                    email: 'nobody@example.com',
                    kofi_transaction_id: 'tx-ghost',
                }),
                db,
                clock
            );

            expect(result.status).toBe('cancellation_processed');
            expect(db.calls.updateUserProfile.length).toBe(0);
            expect(db.processedTxIds.has('tx-ghost')).toBe(true);
        });
    });

    // ─────────────────────────────────────────────
    // Donations & shop orders — must NEVER touch role
    // ─────────────────────────────────────────────
    describe('non-subscription events', function() {
        it('acknowledges a Donation without touching role or kofiData', async function() {
            db.users.push(makeUser({
                role: Role.Legendary,
                roleSource: RoleSource.Kofi,
                kofiData: {
                    kofiEmail: 'user@example.com',
                    tierName: 'Legendary',
                    isActive: true,
                    lastPaymentAt: '2026-04-01T00:00:00.000Z',
                },
            }));

            const result = await handleKofiWebhook(
                makePayload({
                    type: 'Donation',
                    is_subscription_payment: false,
                    tier_name: null,
                    kofi_transaction_id: 'tx-donate',
                }),
                db,
                clock
            );

            expect(result.status).toBe('acknowledged_non_subscription');
            // This is the most important assertion in the whole file: a donation
            // on top of an active Legendary subscription must NOT call
            // updateUserProfileAsync at all. If this check fails, BE-1 has
            // regressed and donations are wiping out active subscriptions again.
            expect(db.calls.updateUserProfile.length).toBe(0);
            expect(db.users[0].role).toBe(Role.Legendary);
            expect(db.users[0].kofiData?.isActive).toBe(true);
            expect(db.processedTxIds.has('tx-donate')).toBe(true);
        });

        it('acknowledges a Donation for a user who has not linked their Ko-fi email', async function() {
            const result = await handleKofiWebhook(
                makePayload({
                    type: 'Donation',
                    is_subscription_payment: false,
                    email: 'donor@example.com',
                    tier_name: null,
                    kofi_transaction_id: 'tx-ext-donate',
                }),
                db,
                clock
            );

            expect(result.status).toBe('acknowledged_non_subscription');
            // Donations must not be queued for later linking — the unmatched
            // queue is reserved for subscription payments only.
            expect(db.unmatchedWebhooks.length).toBe(0);
            expect(db.processedTxIds.has('tx-ext-donate')).toBe(true);
        });

        it('acknowledges a Shop Order without touching role', async function() {
            db.users.push(makeUser({
                role: Role.Enchanted,
                roleSource: RoleSource.Kofi,
                kofiData: { kofiEmail: 'user@example.com', tierName: 'Enchanted', isActive: true },
            }));

            const result = await handleKofiWebhook(
                makePayload({
                    type: 'Shop Order',
                    is_subscription_payment: false,
                    tier_name: null,
                    kofi_transaction_id: 'tx-shop',
                }),
                db,
                clock
            );

            expect(result.status).toBe('acknowledged_non_subscription');
            expect(db.calls.updateUserProfile.length).toBe(0);
            expect(db.users[0].role).toBe(Role.Enchanted);
        });
    });

    // ─────────────────────────────────────────────
    // Idempotency — BE-2
    // ─────────────────────────────────────────────
    describe('idempotency', function() {
        it('short-circuits with duplicate_ignored if the transaction id was already processed', async function() {
            db.processedTxIds.add('tx-dup');
            db.users.push(makeUser({ kofiData: { kofiEmail: 'user@example.com', isActive: false } }));

            const result = await handleKofiWebhook(
                makePayload({ kofi_transaction_id: 'tx-dup' }),
                db,
                clock
            );

            expect(result.status).toBe('duplicate_ignored');
            expect(db.calls.updateUserProfile.length).toBe(0);
            expect(db.calls.findUserByKofiEmail.length).toBe(0);
            // We do NOT re-mark a duplicate — it is already recorded.
            expect(db.calls.markProcessed.length).toBe(0);
        });

        it('processes a second webhook with a different transaction id normally', async function() {
            db.processedTxIds.add('tx-first');
            db.users.push(makeUser({ kofiData: { kofiEmail: 'user@example.com', isActive: false } }));

            const result = await handleKofiWebhook(
                makePayload({ kofi_transaction_id: 'tx-second' }),
                db,
                clock
            );

            expect(result.status).toBe('ok');
            expect(db.processedTxIds.has('tx-second')).toBe(true);
            expect(db.calls.updateUserProfile.length).toBe(1);
        });

        it('processes the webhook but skips marking when the payload has no kofi_transaction_id', async function() {
            db.users.push(makeUser({ kofiData: { kofiEmail: 'user@example.com', isActive: false } }));

            const payload = makePayload({ kofi_transaction_id: undefined });
            const result = await handleKofiWebhook(payload, db, clock);

            expect(result.status).toBe('ok');
            expect(db.calls.updateUserProfile.length).toBe(1);
            expect(db.calls.markProcessed.length).toBe(0);
        });
    });

    // ─────────────────────────────────────────────
    // Input validation / edge cases
    // ─────────────────────────────────────────────
    describe('payload validation', function() {
        it('returns no_email when the payload has no email', async function() {
            const result = await handleKofiWebhook(
                makePayload({ email: undefined }),
                db,
                clock
            );

            expect(result.status).toBe('no_email');
            expect(db.calls.updateUserProfile.length).toBe(0);
            expect(db.calls.markProcessed.length).toBe(0);
            expect(loggerWarnStub.called).toBe(true);
        });

        it('matches users by lowercased email even if Ko-fi sends mixed case', async function() {
            db.users.push(makeUser({
                kofiData: { kofiEmail: 'user@example.com', isActive: false },
            }));

            const result = await handleKofiWebhook(
                makePayload({ email: 'User@Example.COM', kofi_transaction_id: 'tx-case' }),
                db,
                clock
            );

            expect(result.status).toBe('ok');
            expect(db.calls.findUserByKofiEmail[0]).toBe('user@example.com');
        });
    });
});
