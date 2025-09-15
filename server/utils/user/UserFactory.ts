import type { User } from './User';
import { AnonymousUser, AuthenticatedUser } from './User';
import { logger } from '../../logger';
import { v4 as uuid } from 'uuid';
import jwt from 'jsonwebtoken';
import * as Contract from '../../game/core/utils/Contract';
import type { ParsedUrlQuery } from 'node:querystring';
import type { IUserDataEntity } from '../../services/DynamoDBInterfaces';

/**
 * Factory class responsible for creating the appropriate User instance
 * based on authentication status and data
 */
export class UserFactory {
    /**
     * Creates a user instance from a JWT token
     * @param token JWT token
     * @returns A Promise that resolves to a User instance (either Authenticated or Anonymous)
     */
    public createUserFromTokenAsync(token: string): Promise<User> {
        throw new Error('UserFactory.createUserFromTokenAsync: Function not implemented.');
    }

    /**
     * Creates an anonymous user with a generated ID or provided ID
     * @param id Optional ID for the anonymous user
     * @param name Optional name for the anonymous user
     * @returns An AnonymousUser instance
     */
    public createAnonymousUser(id?: string, name?: string): AnonymousUser {
        return new AnonymousUser(id || uuid(), name || 'Anonymous');
    }

    public createAnonymousUserFromQuery(query?: ParsedUrlQuery): AnonymousUser {
        if (query.user) {
            // Check if it's a string that needs parsing
            let queryUser;
            if (typeof query.user === 'string') {
                queryUser = JSON.parse(query.user);
            } else {
                queryUser = query.user;
            }
            if (queryUser) {
                return new AnonymousUser(queryUser.id, queryUser.username);
            }
        }
        return new AnonymousUser(uuid(), 'AnonymousPlayer');
    }

    /**
     * Verifies JWT token and creates an AuthenticatedUser from the provided user data
     * @param token JWT token to verify
     * @param userData User data to create the AuthenticatedUser with
     * @returns AuthenticatedUser instance if token is valid, null otherwise
     */
    public verifyTokenAndCreateAuthenticatedUser(token: string, userData: IUserDataEntity): AuthenticatedUser | AnonymousUser | null {
        try {
            const secret = process.env.NEXTAUTH_SECRET;
            Contract.assertTrue(!!secret, 'NEXTAUTH_SECRET environment variable must be set and not empty for authentication to work');

            const decoded = jwt.verify(token, secret) as any;
            if (!decoded.userId) {
                throw new Error('Parameter userId missing in JWT token');
            }

            // Update the user data with the decoded UUID
            const updatedUserData = {
                ...userData,
                id: decoded.userId
            };

            return new AuthenticatedUser(updatedUserData);
        } catch (error) {
            logger.error('Error verifying JWT token:', { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }
}