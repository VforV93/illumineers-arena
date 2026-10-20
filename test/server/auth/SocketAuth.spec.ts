import sinon from 'sinon';
import jwt from 'jsonwebtoken';

import { createSocketAuthMiddleware } from '../../../server/gamenode/SocketAuth';
import { UserFactory } from '../../../server/utils/user/UserFactory';
import { inventoryService } from '../../../server/cosmetics/InventoryService';
import { Role, RoleSource } from '../../../server/utils/RoleUtils';
import { logger } from '../../../server/logger';
import type { User } from '../../../server/utils/user/User';
import type { IUserProfileDataEntity } from '../../../server/services/MongoDBInterfaces';

/**
 * Regression tests for socket impersonation: the socket user must be built only from the
 * verified JWT's stable `id` claim plus the DB profile. A forged `userId` claim (previously
 * settable through NextAuth `update()`) and a client-supplied `handshake.query.user` must not
 * change who the socket is, nor its username / role / preferences.
 */
describe('Socket auth middleware', function() {
    const SECRET = 'socket-auth-spec-secret';
    const ATTACKER_ID = 'discord_attacker';
    const VICTIM_ID = 'discord_victim';

    interface FakeSocket {
        handshake: { auth: Record<string, unknown>; query: Record<string, unknown> };
        data: { user?: User };
    }

    let previousSecret: string | undefined;
    let fakeDb: {
        getUserProfileAsync: sinon.SinonStub;
        recordNewLoginAsync: sinon.SinonStub;
        getEmailWhitelistAsync: sinon.SinonStub;
        updateUserProfileAsync: sinon.SinonStub;
        saveUserProfileAsync: sinon.SinonStub;
    };
    let sandbox: sinon.SinonSandbox;
    let middleware: ReturnType<typeof createSocketAuthMiddleware>;

    function makeProfile(id: string, username: string, role: Role): IUserProfileDataEntity {
        return {
            id,
            username,
            createdAt: '2025-01-01T00:00:00.000Z',
            lastLogin: '2025-01-01T00:00:00.000Z',
            showWelcomeMessage: false,
            role,
            roleSource: RoleSource.Default,
            roleProtected: false,
            preferences: { cardback: `${username}-cardback` },
        };
    }

    function sign(payload: object, secret = SECRET): string {
        return jwt.sign(payload, secret, { algorithm: 'HS256' });
    }

    function makeSocket(token: unknown, queryUser?: unknown): FakeSocket {
        return {
            handshake: {
                auth: token === undefined ? {} : { token },
                query: queryUser === undefined ? {} : { user: JSON.stringify(queryUser) },
            },
            data: {},
        };
    }

    /** Runs the middleware and resolves with the error passed to `next` (undefined on success). */
    function runAsync(socket: FakeSocket): Promise<Error | undefined> {
        return new Promise((resolve) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            middleware(socket as any, (err?: Error) => resolve(err));
        });
    }

    /** What a malicious client would send in `handshake.query.user` to pose as the victim. */
    const spoofedQueryUser = {
        authenticated: true,
        id: VICTIM_ID,
        username: 'Victim',
        role: Role.SuperMod,
        preferences: { cardback: 'stolen-cardback' },
    };

    beforeEach(function() {
        previousSecret = process.env.NEXTAUTH_SECRET;
        process.env.NEXTAUTH_SECRET = SECRET;

        sandbox = sinon.createSandbox();
        for (const level of ['info', 'warn', 'error'] as const) {
            sandbox.stub(logger, level);
        }
        sandbox.stub(inventoryService, 'resolveEquippedAsync').resolves(undefined);

        const profiles = new Map<string, IUserProfileDataEntity>([
            [ATTACKER_ID, makeProfile(ATTACKER_ID, 'Attacker', Role.Common)],
            [VICTIM_ID, makeProfile(VICTIM_ID, 'Victim', Role.SuperMod)],
        ]);
        fakeDb = {
            getUserProfileAsync: sinon.stub().callsFake((id: string) => Promise.resolve(profiles.get(id))),
            recordNewLoginAsync: sinon.stub().resolves(),
            getEmailWhitelistAsync: sinon.stub().resolves([]),
            updateUserProfileAsync: sinon.stub().resolves({ modifiedCount: 1 }),
            saveUserProfileAsync: sinon.stub().resolves({ success: true }),
        };

        const factory = new UserFactory();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (factory as any).dbServicePromise = Promise.resolve(fakeDb);
        middleware = createSocketAuthMiddleware(factory);
    });

    afterEach(function() {
        sandbox.restore();
        process.env.NEXTAUTH_SECRET = previousSecret;
    });

    it('authenticates a valid token as the user identified by its id claim', async function() {
        const socket = makeSocket(sign({ id: ATTACKER_ID, name: 'Attacker' }));

        const err = await runAsync(socket);

        expect(err).toBeUndefined();
        expect(socket.data.user.getId()).toBe(ATTACKER_ID);
        expect(socket.data.user.getUsername()).toBe('Attacker');
        expect(socket.data.user.getRole()).toBe(Role.Common);
    });

    it('ignores a forged userId claim and keeps the token holder\'s own identity', async function() {
        const socket = makeSocket(sign({ id: ATTACKER_ID, name: 'Attacker', userId: VICTIM_ID }));

        const err = await runAsync(socket);

        expect(err).toBeUndefined();
        expect(socket.data.user.getId()).toBe(ATTACKER_ID);
        expect(fakeDb.getUserProfileAsync.calledWith(VICTIM_ID)).toBe(false);
    });

    it('ignores a spoofed handshake.query.user (id, username, role, preferences)', async function() {
        const socket = makeSocket(sign({ id: ATTACKER_ID, name: 'Attacker', userId: VICTIM_ID }), spoofedQueryUser);

        const err = await runAsync(socket);

        expect(err).toBeUndefined();
        const user = socket.data.user;
        expect(user.getId()).toBe(ATTACKER_ID);
        expect(user.getUsername()).toBe('Attacker');
        expect(user.getRole()).toBe(Role.Common);
        expect(user.getPreferences().cardback).toBe('Attacker-cardback');
        expect(fakeDb.getUserProfileAsync.calledWith(VICTIM_ID)).toBe(false);
    });

    it('rejects a token that only carries a userId claim (no stable id)', async function() {
        const socket = makeSocket(sign({ userId: VICTIM_ID, name: 'Victim' }), spoofedQueryUser);

        const err = await runAsync(socket);

        expect(err).toEqual(jasmine.any(Error));
        expect(socket.data.user).toBeUndefined();
        expect(fakeDb.getUserProfileAsync.called).toBe(false);
    });

    it('rejects a token signed with the wrong secret', async function() {
        const socket = makeSocket(sign({ id: VICTIM_ID, name: 'Victim' }, 'not-the-secret'), spoofedQueryUser);

        const err = await runAsync(socket);

        expect(err).toEqual(jasmine.any(Error));
        expect(socket.data.user).toBeUndefined();
    });

    it('rejects a connection with no token, even if query.user claims to be authenticated', async function() {
        const socket = makeSocket(undefined, spoofedQueryUser);

        const err = await runAsync(socket);

        expect(err).toEqual(jasmine.any(Error));
        expect(socket.data.user).toBeUndefined();
        expect(fakeDb.getUserProfileAsync.called).toBe(false);
    });

    it('rejects a non-string token', async function() {
        const socket = makeSocket({ id: VICTIM_ID });

        const err = await runAsync(socket);

        expect(err).toEqual(jasmine.any(Error));
        expect(socket.data.user).toBeUndefined();
    });
});
