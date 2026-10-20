import type { Socket as IOSocket } from 'socket.io';
import { logger } from '../logger';
import type { UserFactory } from '../utils/user/UserFactory';

/**
 * Builds the socket.io middleware that authenticates a connecting socket.
 *
 * Identity comes ONLY from the NextAuth JWT in `handshake.auth.token`: its stable `id` claim
 * selects the profile, and username / role / preferences are loaded from the database by
 * `createUserFromTokenAsync`. `handshake.query.user` and any `userId` claim are ignored, so a
 * client cannot open a socket as another user or spoof its own role or cosmetics.
 */
export function createSocketAuthMiddleware(userFactory: Pick<UserFactory, 'createUserFromTokenAsync'>) {
    return (socket: Pick<IOSocket, 'handshake' | 'data'>, next: (err?: Error) => void): void => {
        (async () => {
            try {
                const token: unknown = socket.handshake.auth?.token;
                if (typeof token !== 'string' || token.length === 0) {
                    logger.error('Socket connection rejected: no auth token provided');
                    return next(new Error('Authentication failed'));
                }

                const user = await userFactory.createUserFromTokenAsync(token);
                if (!user?.isAuthenticatedUser()) {
                    logger.error('Socket connection rejected: Error when creating user, no valid authentication provided');
                    return next(new Error('Authentication failed'));
                }

                socket.data.user = user;
                return next();
            } catch (error) {
                logger.error('Socket auth middleware error:', error);
                return next(new Error('Authentication error'));
            }
        })();
    };
}
