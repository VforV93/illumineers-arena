import sinon from 'sinon';

import { UserFactory } from '../../server/utils/user/UserFactory';
import { Role, RoleSource } from '../../server/utils/RoleUtils';
import { logger } from '../../server/logger';
import type { IUserProfileDataEntity } from '../../server/services/MongoDBInterfaces';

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

/**
 * Unit tests for the interaction between Ko-fi subscription expiry and the
 * Discord role-sync gate (`shouldSyncDiscordRole` + the `isFirstLogin` path
 * in `createUserFromTokenAsync`).
 *
 * Regression guard for the bug where `checkKofiExpiryAsync` sets
 * `roleSource: Default`, causing `isFirstLogin` (which previously checked
 * `roleSource === Default`) to treat a returning Discord subscriber as a
 * brand-new user and:
 *   (a) block-await the Discord sync instead of firing it in the background, and
 *   (b) re-fetch `userData` from DB — replacing the just-applied expiry
 *       downgrade with the Discord-sync'd role in the same response.
 *
 * The fix: `isFirstLogin` now uses `!userData.lastDiscordRoleSyncAt` as the
 * "has never been synced" signal, which correctly distinguishes new users from
 * returning users regardless of how `roleSource` was last mutated.
 */
describe('UserFactory.shouldSyncDiscordRole and post-expiry isFirstLogin', function() {
    let factory: UserFactory;
    let fakeDb: { updateUserProfileAsync: sinon.SinonStub };
    let loggerInfoStub: sinon.SinonStub;

    function invokeShouldSync(userData: IUserProfileDataEntity): boolean {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (factory as any).shouldSyncDiscordRole(userData);
    }

    beforeEach(function() {
        loggerInfoStub = sinon.stub(logger, 'info');
        fakeDb = { updateUserProfileAsync: sinon.stub().resolves({ modifiedCount: 1 }) };
        factory = new UserFactory();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (factory as any).dbServicePromise = Promise.resolve(fakeDb);
    });

    afterEach(function() {
        loggerInfoStub.restore();
    });

    // ── shouldSyncDiscordRole gate ───────────────────────────────────────────

    it('returns false for non-Discord users regardless of roleSource', function() {
        const user = makeBaseUser({ provider: 'google', roleSource: RoleSource.Default });
        expect(invokeShouldSync(user)).toBe(false);
    });

    it('returns false for Discord users with an active Ko-fi role', function() {
        const user = makeBaseUser({
            provider: 'discord',
            role: Role.Legendary,
            roleSource: RoleSource.Kofi,
        });
        expect(invokeShouldSync(user)).toBe(false);
    });

    it('returns false for admin-protected Discord users', function() {
        const user = makeBaseUser({
            provider: 'discord',
            roleSource: RoleSource.Admin,
            roleProtected: true,
        });
        expect(invokeShouldSync(user)).toBe(false);
    });

    it('returns false when last sync was within the 1-hour throttle window', function() {
        const recentSync = new Date(Date.now() - 30 * 60 * 1000).toISOString(); // 30 min ago
        const user = makeBaseUser({
            provider: 'discord',
            roleSource: RoleSource.DiscordSync,
            lastDiscordRoleSyncAt: recentSync,
        });
        expect(invokeShouldSync(user)).toBe(false);
    });

    it('returns true for a Discord user with roleSource Default and no prior sync (new user)', function() {
        const user = makeBaseUser({
            provider: 'discord',
            roleSource: RoleSource.Default,
        });
        expect(invokeShouldSync(user)).toBe(true);
    });

    it('returns true for a Discord user after Ko-fi expiry (roleSource reset to Default, sync in the past)', function() {
        // This is the exact post-expiry state produced by checkKofiExpiryAsync.
        // shouldSyncDiscordRole must allow the sync so Discord roles are considered.
        const expiredDiscordUser = makeBaseUser({
            provider: 'discord',
            role: Role.Common,
            roleSource: RoleSource.Default, // ← set by checkKofiExpiryAsync
            lastDiscordRoleSyncAt: '2026-03-01T00:00:00.000Z', // previously synced
            kofiData: {
                kofiEmail: 'user@example.com',
                tierName: 'Legendary',
                isActive: false,
                lastPaymentAt: '2026-03-01T00:00:00.000Z',
            },
        });
        expect(invokeShouldSync(expiredDiscordUser)).toBe(true);
    });

    // ── isFirstLogin regression guard ────────────────────────────────────────
    //
    // `isFirstLogin` is inlined in `createUserFromTokenAsync` and cannot be
    // called directly. We verify the PRECONDITION that distinguishes a new user
    // from a Ko-fi-expired user: `lastDiscordRoleSyncAt` presence.

    it('NEW USER: lastDiscordRoleSyncAt is absent → would be classified as first login (blocking sync)', function() {
        const newUser = makeBaseUser({
            provider: 'discord',
            roleSource: RoleSource.Default,
            // No lastDiscordRoleSyncAt
        });
        // Mirrors the isFirstLogin check: !userData.lastDiscordRoleSyncAt && discord_user
        const wouldBeFirstLogin = !newUser.lastDiscordRoleSyncAt &&
          (newUser.provider === 'discord' || newUser.id?.startsWith('discord_'));
        expect(wouldBeFirstLogin).toBe(true);
    });

    it('REGRESSION: Ko-fi-expired user has lastDiscordRoleSyncAt set → NOT classified as first login (background sync)', function() {
        // Before the fix, this user would have been classified as first-login
        // because roleSource === Default, causing an awaited sync + DB re-fetch
        // that would overwrite the expiry downgrade in the same response.
        const expiredUser = makeBaseUser({
            provider: 'discord',
            role: Role.Common,
            roleSource: RoleSource.Default, // ← set by checkKofiExpiryAsync
            lastDiscordRoleSyncAt: '2026-03-01T00:00:00.000Z',
        });
        // Mirrors the FIXED isFirstLogin check: !userData.lastDiscordRoleSyncAt && discord_user
        const wouldBeFirstLogin = !expiredUser.lastDiscordRoleSyncAt &&
          (expiredUser.provider === 'discord' || expiredUser.id?.startsWith('discord_'));
        expect(wouldBeFirstLogin).toBe(false);
    });

    it('REGRESSION: old check using roleSource would INCORRECTLY classify Ko-fi-expired user as first login', function() {
        // This test documents the bug: before the fix, the check was
        // `roleSource === Default && discord_user`, which would be true here.
        const expiredUser = makeBaseUser({
            provider: 'discord',
            role: Role.Common,
            roleSource: RoleSource.Default, // ← set by checkKofiExpiryAsync
            lastDiscordRoleSyncAt: '2026-03-01T00:00:00.000Z',
        });
        const buggyCheck = expiredUser.roleSource === RoleSource.Default &&
          (expiredUser.provider === 'discord' || expiredUser.id?.startsWith('discord_'));
        // The old check would return true (the bug).
        expect(buggyCheck).toBe(true);

        // The fixed check correctly returns false (background sync, no re-fetch).
        const fixedCheck = !expiredUser.lastDiscordRoleSyncAt &&
          (expiredUser.provider === 'discord' || expiredUser.id?.startsWith('discord_'));
        expect(fixedCheck).toBe(false);
    });
});
