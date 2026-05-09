import sinon from 'sinon';

import { UserFactory } from '../../../server/utils/user/UserFactory';
import { Role, RoleSource } from '../../../server/utils/RoleUtils';
import { logger } from '../../../server/logger';
import type { IUserProfileDataEntity } from '../../../server/services/MongoDBInterfaces';

// Helpers shared across describe blocks
function makeBaseUser(overrides: Partial<IUserProfileDataEntity> = {}): IUserProfileDataEntity {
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
 * Unit tests for UserFactory's private `checkKofiExpiryAsync` method, which
 * is the login-time last line of defense for Ko-fi subscription expiry.
 *
 * We reach into the instance via a loose cast because:
 *   - The method is pure modulo `this.dbServicePromise`
 *   - The public entry point (createUserFromTokenAsync) pulls in JWT verify,
 *     whitelist checks, moderation processing, and Discord sync — all of which
 *     are irrelevant to the expiry rules we want to exercise here
 *
 * The BE-10 regression guard is the "isActive=true + expiresAt=past" test —
 * that combination is "impossible" under normal flows but the login path
 * must still downgrade if it encounters it, because the `isActive` flag is
 * only informational and must not block the expiry check.
 */
describe('UserFactory.checkKofiExpiryAsync', function() {
    // Minimal fake with the single method `checkKofiExpiryAsync` touches.
    interface FakeDb {
        updateUserProfileAsync: sinon.SinonStub;
    }

    let factory: UserFactory;
    let fakeDb: FakeDb;
    let clock: sinon.SinonFakeTimers;
    let loggerInfoStub: sinon.SinonStub;

    const NOW = new Date('2026-04-10T12:00:00.000Z');
    const PAST = '2026-04-01T00:00:00.000Z'; // 9 days before NOW
    const FUTURE = '2026-05-01T00:00:00.000Z'; // 21 days after NOW

    /** Invokes the private method via a loose cast, returning its resolved value. */
    function invokeCheckExpiry(userData: IUserProfileDataEntity): Promise<IUserProfileDataEntity> {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (factory as any).checkKofiExpiryAsync(userData);
    }

    function makeUser(overrides: Partial<IUserProfileDataEntity> = {}): IUserProfileDataEntity {
        return makeBaseUser(overrides);
    }

    beforeEach(function() {
        clock = sinon.useFakeTimers(NOW.getTime());
        loggerInfoStub = sinon.stub(logger, 'info');
        fakeDb = {
            updateUserProfileAsync: sinon.stub().resolves({ modifiedCount: 1 }),
        };
        factory = new UserFactory();
        // Override the private dbServicePromise so checkKofiExpiryAsync uses our fake.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (factory as any).dbServicePromise = Promise.resolve(fakeDb);
    });

    afterEach(function() {
        clock.restore();
        loggerInfoStub.restore();
    });

    // ─────────────────────────────────────────────
    // Short-circuit paths — no DB writes
    // ─────────────────────────────────────────────
    describe('short-circuit paths', function() {
        it('returns user unchanged when roleSource is not Kofi (e.g. DiscordSync)', async function() {
            const user = makeUser({
                role: Role.Legendary,
                roleSource: RoleSource.DiscordSync,
                kofiData: { kofiEmail: 'user@example.com', isActive: false, expiresAt: PAST },
            });

            const result = await invokeCheckExpiry(user);

            expect(result).toBe(user);
            expect(fakeDb.updateUserProfileAsync.called).toBe(false);
        });

        it('returns user unchanged when roleSource is Admin (admin-granted roles are never expired)', async function() {
            const user = makeUser({
                role: Role.Enchanted,
                roleSource: RoleSource.Admin,
                roleProtected: true,
                kofiData: { kofiEmail: 'user@example.com', isActive: false, expiresAt: PAST },
            });

            const result = await invokeCheckExpiry(user);

            expect(result).toBe(user);
            expect(fakeDb.updateUserProfileAsync.called).toBe(false);
        });

        it('returns user unchanged when kofiData is absent', async function() {
            const user = makeUser({ roleSource: RoleSource.Kofi });

            const result = await invokeCheckExpiry(user);

            expect(result).toBe(user);
            expect(fakeDb.updateUserProfileAsync.called).toBe(false);
        });

        it('returns user unchanged when expiresAt is absent (active subscriber)', async function() {
            const user = makeUser({
                role: Role.Legendary,
                roleSource: RoleSource.Kofi,
                kofiData: {
                    kofiEmail: 'user@example.com',
                    tierName: 'Legendary',
                    isActive: true,
                    lastPaymentAt: '2026-04-01T00:00:00.000Z',
                },
            });

            const result = await invokeCheckExpiry(user);

            expect(result).toBe(user);
            expect(fakeDb.updateUserProfileAsync.called).toBe(false);
        });

        it('returns user unchanged when expiresAt is in the future (grace period)', async function() {
            const user = makeUser({
                role: Role.Legendary,
                roleSource: RoleSource.Kofi,
                kofiData: {
                    kofiEmail: 'user@example.com',
                    tierName: 'Legendary',
                    isActive: false,
                    expiresAt: FUTURE,
                },
            });

            const result = await invokeCheckExpiry(user);

            expect(result).toBe(user);
            expect(fakeDb.updateUserProfileAsync.called).toBe(false);
        });
    });

    // ─────────────────────────────────────────────
    // Downgrade path — BE-10 regression guards
    // ─────────────────────────────────────────────
    describe('downgrade on expiry', function() {
        it('downgrades to Common when expiresAt has passed and isActive is false (normal cancellation flow)', async function() {
            const user = makeUser({
                role: Role.Legendary,
                roleSource: RoleSource.Kofi,
                kofiData: {
                    kofiEmail: 'user@example.com',
                    tierName: 'Legendary',
                    isActive: false,
                    expiresAt: PAST,
                },
            });

            const result = await invokeCheckExpiry(user);

            expect(result.role).toBe(Role.Common);
            expect(result.roleSource).toBe(RoleSource.Default);
            expect(fakeDb.updateUserProfileAsync.calledOnce).toBe(true);
            const [userId, updates] = fakeDb.updateUserProfileAsync.firstCall.args;
            expect(userId).toBe('user-1');
            expect(updates.role).toBe(Role.Common);
            expect(updates.roleSource).toBe(RoleSource.Default);
            expect(updates.kofiData?.expiresAt).toBeUndefined();
        });

        it('BE-10 REGRESSION GUARD: downgrades even when isActive is true but expiresAt is in the past', async function() {
            // This represents a corrupted state that the normal webhook path
            // should never produce, but the login handler must still enforce
            // expiry if it encounters it. Prior to BE-10 this test would fail
            // because the `isActive` short-circuit returned the user unchanged.
            const user = makeUser({
                role: Role.Enchanted,
                roleSource: RoleSource.Kofi,
                kofiData: {
                    kofiEmail: 'user@example.com',
                    tierName: 'Enchanted',
                    isActive: true,
                    expiresAt: PAST,
                },
            });

            const result = await invokeCheckExpiry(user);

            expect(result.role).toBe(Role.Common);
            expect(result.roleSource).toBe(RoleSource.Default);
            expect(fakeDb.updateUserProfileAsync.calledOnce).toBe(true);
            const updates = fakeDb.updateUserProfileAsync.firstCall.args[1];
            expect(updates.role).toBe(Role.Common);
            expect(updates.roleSource).toBe(RoleSource.Default);
        });

        it('clears expiresAt on the persisted kofiData so the user does not re-trigger the downgrade', async function() {
            const user = makeUser({
                role: Role.Legendary,
                roleSource: RoleSource.Kofi,
                kofiData: {
                    kofiEmail: 'user@example.com',
                    tierName: 'Legendary',
                    isActive: false,
                    lastPaymentAt: '2026-03-01T00:00:00.000Z',
                    expiresAt: PAST,
                },
            });

            await invokeCheckExpiry(user);

            const updates = fakeDb.updateUserProfileAsync.firstCall.args[1];
            expect(updates.kofiData?.expiresAt).toBeUndefined();
            // Other kofiData fields should be preserved.
            expect(updates.kofiData?.kofiEmail).toBe('user@example.com');
            expect(updates.kofiData?.tierName).toBe('Legendary');
            expect(updates.kofiData?.lastPaymentAt).toBe('2026-03-01T00:00:00.000Z');
        });
    });
});

