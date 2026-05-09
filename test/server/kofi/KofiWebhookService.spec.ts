import sinon from 'sinon';

import type {
    IKofiWebhookDbService,
    KofiWebhookPayload,
} from '../../../server/services/KofiWebhookService';
import {
    handleKofiWebhook,
    handleLinkKofiEmail,
    validateKofiWebhookVerificationToken,
} from '../../../server/services/KofiWebhookService';
import { logger } from '../../../server/logger';
import { Role, RoleSource } from '../../../server/utils/RoleUtils';
import type { IUserProfileDataEntity } from '../../../server/services/MongoDBInterfaces';

/**
 * Lightweight in-memory fake of the narrow MongoDB surface the Ko-fi webhook
 * + link handlers depend on. Every call is recorded on a public `calls` field
 * so tests can assert on arguments without reaching for sinon stubs on every
 * slot.
 */
class FakeKofiDb implements IKofiWebhookDbService {
    public users: IUserProfileDataEntity[] = [];
    public processedTxIds = new Set<string>();
    public unmatchedWebhooks: Record<string, unknown>[] = [];

    // When set, the next updateUserProfileAsync call throws a MongoDB
    // duplicate-key error. Used by BE-8 tests to simulate the race between
    // the preflight availability check and the update against the unique
    // index on `kofiData.kofiEmail`.
    public nextUpdateThrowsE11000 = false;

    // Optional pre-seeded "blocked" emails: checkKofiEmailAvailabilityAsync
    // returns false if `email` is in this set AND the caller is not excluded.
    // Lets BE-8 tests assert the preflight short-circuit independently of
    // any user state.
    public blockedEmails = new Set<string>();

    public calls = {
        findUserByKofiEmail: [] as string[],
        getUserProfile: [] as string[],
        checkKofiEmailAvailability: [] as { email: string; excludeUserId?: string }[],
        updateUserProfile: [] as { userId: string; updates: Partial<IUserProfileDataEntity> }[],
        saveUnmatched: [] as Record<string, unknown>[],
        popUnmatched: [] as string[],
        isProcessed: [] as string[],
        markProcessed: [] as { txId: string; metadata: { type?: string; email?: string; tierName?: string | null } }[],
    };

    public findUserByKofiEmailAsync(email: string): Promise<IUserProfileDataEntity | null> {
        this.calls.findUserByKofiEmail.push(email);
        const match = this.users.find((u) => u.kofiData?.kofiEmail === email) ?? null;
        return Promise.resolve(match);
    }

    public getUserProfileAsync(userId: string): Promise<IUserProfileDataEntity | undefined> {
        this.calls.getUserProfile.push(userId);
        const match = this.users.find((u) => u.id === userId);
        return Promise.resolve(match);
    }

    public checkKofiEmailAvailabilityAsync(
        email: string,
        excludeUserId?: string
    ): Promise<boolean> {
        this.calls.checkKofiEmailAvailability.push({ email, excludeUserId });
        if (this.blockedEmails.has(email.toLowerCase())) {
            return Promise.resolve(false);
        }
        const existing = this.users.find(
            (u) => u.kofiData?.kofiEmail === email.toLowerCase() && u.id !== excludeUserId
        );
        return Promise.resolve(!existing);
    }

    public updateUserProfileAsync(
        userId: string,
        updates: Partial<IUserProfileDataEntity>
    ): Promise<unknown> {
        this.calls.updateUserProfile.push({ userId, updates });
        if (this.nextUpdateThrowsE11000) {
            this.nextUpdateThrowsE11000 = false;
            const err: Error & { code?: number } = new Error(
                'E11000 duplicate key error collection: userProfiles index: kofiData.kofiEmail_1'
            );
            err.code = 11000;
            return Promise.reject(err);
        }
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

    public popUnmatchedKofiWebhooksAsync(email: string): Promise<Record<string, unknown>[]> {
        this.calls.popUnmatched.push(email);
        const lower = email.toLowerCase();
        const matched = this.unmatchedWebhooks.filter((w) => w.email === lower);
        this.unmatchedWebhooks = this.unmatchedWebhooks.filter((w) => w.email !== lower);
        return Promise.resolve(matched);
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

describe('KofiWebhookService - validateKofiWebhookVerificationToken', function() {
    it('rejects requests when the server token is unset, even if the payload omits verification_token', function() {
        const result = validateKofiWebhookVerificationToken(undefined, undefined);

        expect(result).toEqual({
            valid: false,
            statusCode: 503,
            error: 'Ko-fi webhook verification is not configured',
            logLevel: 'error',
        });
    });

    it('rejects requests with a missing verification_token when the server token is configured', function() {
        const result = validateKofiWebhookVerificationToken(undefined, 'expected-secret');

        expect(result).toEqual({
            valid: false,
            statusCode: 403,
            error: 'Invalid verification token',
            logLevel: 'warn',
        });
    });

    it('accepts a matching non-empty verification token', function() {
        const result = validateKofiWebhookVerificationToken('expected-secret', 'expected-secret');

        expect(result).toEqual({ valid: true });
    });
});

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

        it('does not overwrite a roleProtected user when processing a subscription payment', async function() {
            db.users.push(makeUser({
                role: Role.Iconic,
                roleSource: RoleSource.Admin,
                roleProtected: true,
                kofiData: {
                    kofiEmail: 'user@example.com',
                    isActive: false,
                },
            }));

            const result = await handleKofiWebhook(
                makePayload({ tier_name: 'Legendary', kofi_transaction_id: 'tx-protected' }),
                db,
                clock
            );

            expect(result.status).toBe('ok');
            const update = db.calls.updateUserProfile[0].updates;
            expect(update.role).toBeUndefined();
            expect(update.roleSource).toBeUndefined();
            expect(update.roleUpdatedAt).toBeUndefined();
            expect(update.kofiData).toEqual(jasmine.objectContaining({
                kofiEmail: 'user@example.com',
                tierName: 'Legendary',
                isActive: true,
                lastPaymentAt: fixedNow.toISOString(),
                kofiTransactionId: 'tx-protected',
            }));
            expect(db.users[0].role).toBe(Role.Iconic);
            expect(db.users[0].roleSource).toBe(RoleSource.Admin);
        });

        // ─────────────────────────────────────────────
        // BE-12: use Ko-fi's own timestamp for lastPaymentAt
        // ─────────────────────────────────────────────
        it('BE-12: uses data.timestamp for lastPaymentAt when present', async function() {
            db.users.push(makeUser({ kofiData: { kofiEmail: 'user@example.com', isActive: false } }));
            const kofiTimestamp = '2026-04-05T09:30:00.000Z';

            const result = await handleKofiWebhook(
                makePayload({
                    tier_name: 'Legendary',
                    kofi_transaction_id: 'tx-ts',
                    timestamp: kofiTimestamp,
                }),
                db,
                clock
            );

            expect(result.status).toBe('ok');
            const update = db.calls.updateUserProfile[0].updates;
            // lastPaymentAt comes from the Ko-fi payload, NOT from clock().
            expect(update.kofiData?.lastPaymentAt).toBe(kofiTimestamp);
            // roleUpdatedAt still comes from clock() — that's OUR audit of when
            // the role change was applied, not when the payment happened.
            expect(update.roleUpdatedAt).toBe(fixedNow.toISOString());
        });

        it('BE-12: falls back to clock() when data.timestamp is missing', async function() {
            db.users.push(makeUser({ kofiData: { kofiEmail: 'user@example.com', isActive: false } }));

            const result = await handleKofiWebhook(
                makePayload({ tier_name: 'Legendary', kofi_transaction_id: 'tx-no-ts', timestamp: undefined }),
                db,
                clock
            );

            expect(result.status).toBe('ok');
            const update = db.calls.updateUserProfile[0].updates;
            expect(update.kofiData?.lastPaymentAt).toBe(fixedNow.toISOString());
        });

        it('BE-12: falls back to clock() when data.timestamp is unparseable', async function() {
            db.users.push(makeUser({ kofiData: { kofiEmail: 'user@example.com', isActive: false } }));

            const result = await handleKofiWebhook(
                makePayload({
                    tier_name: 'Legendary',
                    kofi_transaction_id: 'tx-bad-ts',
                    timestamp: 'not-a-date',
                }),
                db,
                clock
            );

            expect(result.status).toBe('ok');
            const update = db.calls.updateUserProfile[0].updates;
            expect(update.kofiData?.lastPaymentAt).toBe(fixedNow.toISOString());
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

        it('normalizes unmatched webhook email so mixed-case Ko-fi emails can be linked later', async function() {
            const result = await handleKofiWebhook(
                makePayload({ email: 'Mixed.Case@Example.com', kofi_transaction_id: 'tx-mixed-case' }),
                db,
                clock
            );

            expect(result.status).toBe('stored_for_linking');
            expect(db.unmatchedWebhooks[0]).toEqual(
                jasmine.objectContaining({ email: 'mixed.case@example.com' })
            );

            db.users.push(makeUser());
            const outcome = await handleLinkKofiEmail('mixed.case@example.com', 'user-1', db, clock);

            expect(outcome.statusCode).toBe(200);
            if (outcome.statusCode === 200) {
                expect(outcome.body.pendingApplied).toBe(true);
                expect(outcome.body.role).toBe(Role.Legendary);
            }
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

        it('BE-11: sets expiresAt=now (no free grace period) when the user has no prior lastPaymentAt', async function() {
            // A user with no recorded lastPaymentAt has never been charged
            // through the webhook, so cancelling should not extend a 30-day
            // grace period — that would reward a user who never paid. The
            // login path downgrades them on the next hit.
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
            expect(expires).toBe(fixedNow.toISOString());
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

describe('KofiWebhookService - handleLinkKofiEmail', function() {
    let db: FakeKofiDb;
    let loggerInfoStub: sinon.SinonStub;
    let loggerWarnStub: sinon.SinonStub;
    let loggerErrorStub: sinon.SinonStub;
    let fixedNow: Date;

    beforeEach(function() {
        db = new FakeKofiDb();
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
    // Input validation
    // ─────────────────────────────────────────────
    describe('input validation', function() {
        it('returns 400 when kofiEmail is undefined', async function() {
            db.users.push(makeUser());

            const outcome = await handleLinkKofiEmail(undefined, 'user-1', db, clock);

            expect(outcome.statusCode).toBe(400);
            if (outcome.statusCode === 400) {
                expect(outcome.body.success).toBe(false);
                expect(outcome.body.message).toContain('required');
            }
            expect(db.calls.updateUserProfile.length).toBe(0);
        });

        it('returns 400 when kofiEmail is an empty/whitespace string', async function() {
            db.users.push(makeUser());

            const outcome = await handleLinkKofiEmail('   ', 'user-1', db, clock);

            expect(outcome.statusCode).toBe(400);
            expect(db.calls.updateUserProfile.length).toBe(0);
        });

        it('returns 400 when kofiEmail is a non-string (e.g. object)', async function() {
            db.users.push(makeUser());

            const outcome = await handleLinkKofiEmail({ foo: 'bar' }, 'user-1', db, clock);

            expect(outcome.statusCode).toBe(400);
            expect(db.calls.updateUserProfile.length).toBe(0);
        });
    });

    // ─────────────────────────────────────────────
    // First-time link (no prior kofiData)
    // ─────────────────────────────────────────────
    describe('first-time link', function() {
        it('sets kofiData with the normalized email and isActive=false', async function() {
            db.users.push(makeUser());

            const outcome = await handleLinkKofiEmail('User@Example.COM', 'user-1', db, clock);

            expect(outcome.statusCode).toBe(200);
            expect(db.calls.updateUserProfile.length).toBe(1);
            const update = db.calls.updateUserProfile[0].updates;
            expect(update.kofiData).toEqual({ kofiEmail: 'user@example.com', isActive: false });
            // First-time link must not touch role.
            expect(update.role).toBeUndefined();
            expect(update.roleSource).toBeUndefined();
            if (outcome.statusCode === 200) {
                expect(outcome.body.pendingApplied).toBe(false);
            }
        });

        it('applies the most recent pending subscription payment from the unmatched queue', async function() {
            db.users.push(makeUser());
            // Two pending webhooks for the same email — the latest wins.
            db.unmatchedWebhooks.push({
                type: 'Subscription',
                is_subscription_payment: true,
                email: 'user@example.com',
                tier_name: 'Legendary',
                kofi_transaction_id: 'tx-old',
            });
            db.unmatchedWebhooks.push({
                type: 'Subscription',
                is_subscription_payment: true,
                email: 'user@example.com',
                tier_name: 'Enchanted',
                kofi_transaction_id: 'tx-new',
            });

            const outcome = await handleLinkKofiEmail('user@example.com', 'user-1', db, clock);

            expect(outcome.statusCode).toBe(200);
            if (outcome.statusCode === 200) {
                expect(outcome.body.pendingApplied).toBe(true);
                expect(outcome.body.role).toBe(Role.Enchanted);
            }

            // Two updates: the link-write and the pending-apply-write.
            expect(db.calls.updateUserProfile.length).toBe(2);
            const applyUpdate = db.calls.updateUserProfile[1].updates;
            expect(applyUpdate.role).toBe(Role.Enchanted);
            expect(applyUpdate.roleSource).toBe(RoleSource.Kofi);
            expect(applyUpdate.kofiData?.tierName).toBe('Enchanted');
            expect(applyUpdate.kofiData?.isActive).toBe(true);

            // Both webhook transaction ids must be marked processed so a late
            // Ko-fi retry cannot re-apply them.
            expect(db.processedTxIds.has('tx-old')).toBe(true);
            expect(db.processedTxIds.has('tx-new')).toBe(true);
        });

        it('does not overwrite a roleProtected user when applying pending subscription payments', async function() {
            db.users.push(makeUser({
                role: Role.Iconic,
                roleSource: RoleSource.Admin,
                roleProtected: true,
            }));
            db.unmatchedWebhooks.push({
                type: 'Subscription',
                is_subscription_payment: true,
                email: 'user@example.com',
                tier_name: 'Enchanted',
                kofi_transaction_id: 'tx-protected-pending',
            });

            const outcome = await handleLinkKofiEmail('user@example.com', 'user-1', db, clock);

            expect(outcome.statusCode).toBe(200);
            if (outcome.statusCode === 200) {
                expect(outcome.body.pendingApplied).toBe(true);
                expect(outcome.body.role).toBe(Role.Enchanted);
            }

            expect(db.calls.updateUserProfile.length).toBe(2);
            const applyUpdate = db.calls.updateUserProfile[1].updates;
            expect(applyUpdate.role).toBeUndefined();
            expect(applyUpdate.roleSource).toBeUndefined();
            expect(applyUpdate.roleUpdatedAt).toBeUndefined();
            expect(applyUpdate.kofiData).toEqual({
                kofiEmail: 'user@example.com',
                tierName: 'Enchanted',
                isActive: true,
                lastPaymentAt: fixedNow.toISOString(),
                kofiTransactionId: 'tx-protected-pending',
            });
            expect(db.users[0].role).toBe(Role.Iconic);
            expect(db.users[0].roleSource).toBe(RoleSource.Admin);
        });

        it('discards pending donations and shop orders during link, does not queue them for later', async function() {
            db.users.push(makeUser());
            db.unmatchedWebhooks.push({
                type: 'Donation',
                is_subscription_payment: false,
                email: 'user@example.com',
                tier_name: null,
                kofi_transaction_id: 'tx-donate',
            });

            const outcome = await handleLinkKofiEmail('user@example.com', 'user-1', db, clock);

            expect(outcome.statusCode).toBe(200);
            if (outcome.statusCode === 200) {
                expect(outcome.body.pendingApplied).toBe(false);
            }
            // Only the link write happened — no role update from the donation.
            expect(db.calls.updateUserProfile.length).toBe(1);
            // Queue is now empty (pop drained everything for that email).
            expect(db.unmatchedWebhooks.length).toBe(0);
        });
    });

    // ─────────────────────────────────────────────
    // BE-6 — Reset on re-link
    // ─────────────────────────────────────────────
    describe('BE-6: reset on email re-link', function() {
        it('resets kofiData AND downgrades role when re-linking a Kofi-sourced Legendary user', async function() {
            db.users.push(makeUser({
                role: Role.Legendary,
                roleSource: RoleSource.Kofi,
                roleUpdatedAt: '2026-03-01T00:00:00.000Z',
                kofiData: {
                    kofiEmail: 'old@example.com',
                    tierName: 'Legendary',
                    isActive: true,
                    lastPaymentAt: '2026-03-01T00:00:00.000Z',
                    kofiTransactionId: 'tx-old-sub',
                },
            }));

            const outcome = await handleLinkKofiEmail('new@example.com', 'user-1', db, clock);

            expect(outcome.statusCode).toBe(200);
            // The re-link update must wipe the old tier state entirely and
            // downgrade the role so the user can't keep Legendary benefits
            // tied to an email they no longer control.
            const update = db.calls.updateUserProfile[0].updates;
            expect(update.kofiData).toEqual({ kofiEmail: 'new@example.com', isActive: false });
            expect(update.role).toBe(Role.Common);
            expect(update.roleSource).toBe(RoleSource.Default);
            expect(update.roleUpdatedAt).toBe(fixedNow.toISOString());

            // Regression guard: the user in the fake db now has Common role.
            expect(db.users[0].role).toBe(Role.Common);
            expect(db.users[0].kofiData?.tierName).toBeUndefined();
        });

        it('preserves a non-Kofi role (e.g. admin-protected) when re-linking', async function() {
            db.users.push(makeUser({
                role: Role.Enchanted,
                roleSource: RoleSource.Admin,
                roleProtected: true,
                kofiData: {
                    kofiEmail: 'old@example.com',
                    tierName: 'Legendary',
                    isActive: true,
                },
            }));

            const outcome = await handleLinkKofiEmail('new@example.com', 'user-1', db, clock);

            expect(outcome.statusCode).toBe(200);
            const update = db.calls.updateUserProfile[0].updates;
            // kofiData still reset — the re-link is still a fresh start for
            // Ko-fi purposes.
            expect(update.kofiData).toEqual({ kofiEmail: 'new@example.com', isActive: false });
            // But role is NOT downgraded — it was admin-sourced, not Kofi.
            expect(update.role).toBeUndefined();
            expect(update.roleSource).toBeUndefined();
            expect(db.users[0].role).toBe(Role.Enchanted);
        });

        it('re-linking to the SAME email is idempotent — no reset, no downgrade', async function() {
            db.users.push(makeUser({
                role: Role.Legendary,
                roleSource: RoleSource.Kofi,
                kofiData: {
                    kofiEmail: 'user@example.com',
                    tierName: 'Legendary',
                    isActive: true,
                    lastPaymentAt: '2026-03-01T00:00:00.000Z',
                },
            }));

            const outcome = await handleLinkKofiEmail('user@example.com', 'user-1', db, clock);

            expect(outcome.statusCode).toBe(200);
            const update = db.calls.updateUserProfile[0].updates;
            // Existing tier data is preserved; only kofiEmail is set (no-op
            // in this case since it already matches).
            expect(update.kofiData?.kofiEmail).toBe('user@example.com');
            expect(update.kofiData?.tierName).toBe('Legendary');
            expect(update.kofiData?.isActive).toBe(true);
            // Role must NOT be touched on a same-email re-link.
            expect(update.role).toBeUndefined();
            expect(update.roleSource).toBeUndefined();
        });

        it('applies pending subscription after reset, so a re-link with paid sub on new email still grants tier', async function() {
            db.users.push(makeUser({
                role: Role.Legendary,
                roleSource: RoleSource.Kofi,
                kofiData: { kofiEmail: 'old@example.com', tierName: 'Legendary', isActive: true },
            }));
            db.unmatchedWebhooks.push({
                type: 'Subscription',
                is_subscription_payment: true,
                email: 'new@example.com',
                tier_name: 'Enchanted',
                kofi_transaction_id: 'tx-new-sub',
            });

            const outcome = await handleLinkKofiEmail('new@example.com', 'user-1', db, clock);

            expect(outcome.statusCode).toBe(200);
            if (outcome.statusCode === 200) {
                expect(outcome.body.pendingApplied).toBe(true);
                expect(outcome.body.role).toBe(Role.Enchanted);
            }
            // Two updates: reset + pending apply. Final state is Enchanted,
            // not a stranded Common.
            expect(db.calls.updateUserProfile.length).toBe(2);
            const final = db.users[0];
            expect(final.role).toBe(Role.Enchanted);
            expect(final.roleSource).toBe(RoleSource.Kofi);
            expect(final.kofiData?.tierName).toBe('Enchanted');
        });
    });

    // ─────────────────────────────────────────────
    // BE-8 — Email-availability races
    // ─────────────────────────────────────────────
    describe('BE-8: email already linked to another account', function() {
        it('returns 409 on the preflight availability check', async function() {
            db.users.push(makeUser());
            db.blockedEmails.add('taken@example.com');

            const outcome = await handleLinkKofiEmail('taken@example.com', 'user-1', db, clock);

            expect(outcome.statusCode).toBe(409);
            if (outcome.statusCode === 409) {
                expect(outcome.body.success).toBe(false);
                expect(outcome.body.message).toContain('already linked');
            }
            // Preflight short-circuits — no update attempt.
            expect(db.calls.updateUserProfile.length).toBe(0);
        });

        it('returns 409 on a duplicate-key race (E11000) during the update', async function() {
            db.users.push(makeUser());
            // Preflight check passes — blockedEmails is empty — but the
            // subsequent update throws E11000 as though another user had
            // landed between the check and the write.
            db.nextUpdateThrowsE11000 = true;

            const outcome = await handleLinkKofiEmail('taken@example.com', 'user-1', db, clock);

            expect(outcome.statusCode).toBe(409);
            if (outcome.statusCode === 409) {
                expect(outcome.body.message).toContain('already linked');
            }
            // One update was ATTEMPTED (and rejected), nothing else.
            expect(db.calls.updateUserProfile.length).toBe(1);
            // Log should include a warn about the race.
            expect(loggerWarnStub.called).toBe(true);
        });

        it('lets non-E11000 errors bubble up', async function() {
            db.users.push(makeUser());
            // Stub an update rejection that is NOT a duplicate-key error.
            const originalUpdate = db.updateUserProfileAsync.bind(db);
            db.updateUserProfileAsync = () => Promise.reject(new Error('boom'));

            let caught: Error | null = null;
            try {
                await handleLinkKofiEmail('user@example.com', 'user-1', db, clock);
            } catch (err) {
                caught = err as Error;
            }
            expect(caught).not.toBeNull();
            expect(caught?.message).toBe('boom');

            db.updateUserProfileAsync = originalUpdate;
        });
    });
});
