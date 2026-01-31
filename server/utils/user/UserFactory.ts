import type { User } from './User';
import { AnonymousUser, AuthenticatedUser } from './User';
import { logger } from '../../logger';
import { v4 as uuid } from 'uuid';
import jwt from 'jsonwebtoken';
import * as Contract from '../../game/core/utils/Contract';
import type { IUserDataEntity, IUserProfileDataEntity, UserPreferences } from '../../services/MongoDBInterfaces';
import { getMongoDbServiceAsync } from '../../services/MongoDBService';
import { ModerationType } from '../../services/MongoDBInterfaces';
import { getGuildMemberWithRoleNames } from '../../lib/discord';
import { InMemoryCache } from '../cache/InMemoryCache';


const getDefaultSoundPreferences = () => ({
    muteAllSound: false,
    muteCardAndButtonClickSound: false,
    muteChatSound: false,
    muteYourTurn: false,
    muteOpponentFoundSound: false,
});

const getDefaultPreferences = (): UserPreferences => ({
    avatar: 'common/profile-1',
    cardback: null,
    sound: getDefaultSoundPreferences()
});

/**
 * Factory class responsible for creating the appropriate User instance
 * based on authentication status and data
 */
export class UserFactory {
    private dbServicePromise = getMongoDbServiceAsync();
    private readonly MS_PER_DAY = 24 * 60 * 60 * 1000;

    // Shared caches across all UserFactory instances (static)
    // Cache for user profiles (3 minute TTL)
    private static readonly userProfileCache = new InMemoryCache<IUserProfileDataEntity>(3 * 60 * 1000);

    // Cache for email whitelist (2 minute TTL - shorter since it's security-related)
    private static readonly whitelistCache = new InMemoryCache<string[]>(2 * 60 * 1000);

    // Cache for Discord guild member roles (5 minute TTL - roles don't change frequently)
    private static readonly guildMemberCache = new InMemoryCache<{ id: string; name: string }[]>(5 * 60 * 1000);

    // Cache key for whitelist (single entry)
    private static readonly WHITELIST_CACHE_KEY = 'email_whitelist';

    /**
     * Invalidate user profile cache for a specific user
     * @param userId User ID to invalidate
     */
    public invalidateUserCache(userId: string): void {
        UserFactory.userProfileCache.delete(userId);
    }

    /**
     * Invalidate email whitelist cache
     * Call this when the whitelist is updated
     */
    public invalidateWhitelistCache(): void {
        UserFactory.whitelistCache.delete(UserFactory.WHITELIST_CACHE_KEY);
    }

    /**
     * Invalidate guild member cache for a specific user
     * @param userId User ID to invalidate
     */
    public invalidateGuildMemberCache(userId: string): void {
        UserFactory.guildMemberCache.delete(userId);
    }

    private normalizeEmail(email?: string): string | null {
        if (!email) {
            return null;
        }

        const normalizedEmail = email.toLowerCase().trim();
        return normalizedEmail.length > 0 ? normalizedEmail : null;
    }

    private async getActiveWhitelistAsync(): Promise<string[]> {
        // Check cache first
        const cached = UserFactory.whitelistCache.get(UserFactory.WHITELIST_CACHE_KEY);
        if (cached !== undefined) {
            return cached;
        }

        const dbService = await this.dbServicePromise;

        if (!dbService) {
            logger.warn('MongoDB service unavailable; email whitelist cannot be loaded');
            return [];
        }

        const whitelistEntries = await dbService.getEmailWhitelistAsync();

        const whitelist = whitelistEntries
            .map((entry) => this.normalizeEmail(entry.email))
            .filter((email): email is string => !!email);

        // Cache the result
        UserFactory.whitelistCache.set(UserFactory.WHITELIST_CACHE_KEY, whitelist);

        return whitelist;
    }

    private async isEmailWhitelistedAsync(email: string): Promise<{ allowed: boolean; whitelistEnabled: boolean }> {
        const normalizedEmail = this.normalizeEmail(email);
        const whitelist = await this.getActiveWhitelistAsync();

        if (whitelist.length === 0) {
            return { allowed: true, whitelistEnabled: false };
        }

        return {
            allowed: !!normalizedEmail && whitelist.includes(normalizedEmail),
            whitelistEnabled: true
        };
    }

    /**
     * Creates a user instance from a JWT token
     * @param _token JWT token (unused parameter)
     * @returns A Promise that resolves to a User instance (either Authenticated or Anonymous)
     */
    public async createUserFromTokenAsync(token: string): Promise<User> {
        try {
            const dbService = await this.dbServicePromise;
            const basicUser = await this.authenticateWithTokenAsync(token);

            if (!basicUser) {
                logger.error('Token authentication failed: basicUser is null', { token: token.substring(0, 20) + '...' });
                throw new Error('Token authentication failed, User not found from token');
            }

            logger.info('Basic user authenticated, fetching profile', { userId: basicUser.id, username: basicUser.username });

            // Check cache first
            let userData = UserFactory.userProfileCache.get(basicUser.id);

            if (!userData) {
                // Cache miss - fetch from database
                userData = await dbService.getUserProfileAsync(basicUser.id);

                if (!userData) {
                    logger.error(`User profile not found for authenticated user ${basicUser.id}`);
                    throw new Error(`User profile not found for authenticated user ${basicUser.id}`);
                }

                // Cache the user profile
                UserFactory.userProfileCache.set(basicUser.id, userData);
            }

            // Fetch Discord guild member roles and update user role in database
            const roleNames = await this.getGuildMemberAsync(token);

            // Define allowed roles in order of importance (highest to lowest)
            const allowedRoles = [/* 'Super Mod', */'Iconic', 'Enchanted', 'Legendary', 'Common']; // TODO: Add Super Mod back in when terminated the tests
            const rolePriority: Record<string, number> = {
                /* 'Super Mod': 0, */
                Iconic: 1,
                Enchanted: 2,
                Legendary: 3,
                Common: 4
            };

            let selectedRole = 'Common'; // Default role

            if (roleNames && roleNames.length > 0) {
                // Filter to only include allowed roles and sort by priority
                const filteredRoles = roleNames
                    .filter((role) => allowedRoles.includes(role.name))
                    .sort((a, b) => {
                        const priorityA = rolePriority[a.name] ?? 999;
                        const priorityB = rolePriority[b.name] ?? 999;
                        return priorityA - priorityB;
                    });

                // Use the first (highest priority) role, or default to 'Common'
                if (filteredRoles.length > 0) {
                    selectedRole = filteredRoles[0].name;
                }
            }

            // Update role in database if it's different from current role
            if (userData.role !== selectedRole) {
                try {
                    await dbService.updateUserProfileAsync(basicUser.id, { role: selectedRole });
                    userData.role = selectedRole;
                    // Update cache with new role
                    UserFactory.userProfileCache.set(basicUser.id, userData);
                    logger.info('Updated user role in database', {
                        userId: basicUser.id,
                        role: selectedRole,
                        hadRoles: roleNames?.length || 0
                    });
                } catch (error) {
                    logger.error('Failed to update user role in database', {
                        userId: basicUser.id,
                        role: selectedRole,
                        error: error instanceof Error ? error.message : String(error)
                    });
                }
            }

            // Re-check email whitelist on every request to ensure access is still valid
            if (userData.email) {
                const whitelistCheck = await this.isEmailWhitelistedAsync(userData.email);
                if (whitelistCheck.whitelistEnabled && !whitelistCheck.allowed) {
                    logger.warn('Access denied: User email no longer in whitelist', {
                        userId: userData.id,
                        username: userData.username,
                        email: userData.email
                    });
                    throw new Error('Access denied: Your email address is no longer authorized to access this application.');
                }
            }

            logger.info('User profile found, processing moderation', { userId: userData.id, username: userData.username });

            userData = await this.processModerationAsync(userData);

            // Update cache with potentially modified moderation data
            UserFactory.userProfileCache.set(userData.id, userData);

            logger.info('Successfully created authenticated user', { userId: userData.id, username: userData.username });
            return new AuthenticatedUser(userData);
        } catch (error) {
            logger.error('Error creating user from token:', {
                error: { message: error.message, stack: error.stack },
                token: token ? token.substring(0, 20) + '...' : 'null'
            });
            throw error;
        }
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

    /**
     * Fetches an existing authenticated user from the database by user ID
     * @param userId The ID of the user to fetch
     * @returns An AuthenticatedUser instance
     */
    public async getAuthenticatedUserByIdAsync(userId: string): Promise<AuthenticatedUser> {
        const dbService = await this.dbServicePromise;
        const userProfile = await dbService.getUserProfileAsync(userId);

        if (!userProfile) {
            throw new Error(`User profile not found for userId: ${userId}`);
        }

        return new AuthenticatedUser(userProfile);
    }

    /**
     * Verifies JWT token and creates an AuthenticatedUser from the provided user data
     * @param token JWT token to verify
     * @param userData User data to create the AuthenticatedUser with
     * @returns AuthenticatedUser instance if token is valid, null otherwise
     */
    public async verifyTokenAndCreateAuthenticatedUser(token: string, userData: IUserDataEntity): Promise<AuthenticatedUser | AnonymousUser | null> {
        try {
            const secret = process.env.NEXTAUTH_SECRET;
            Contract.assertTrue(!!secret, 'NEXTAUTH_SECRET environment variable must be set and not empty for authentication to work');

            const decoded = jwt.verify(token, secret) as { userId: string };
            if (!decoded.userId) {
                throw new Error('Parameter userId missing in JWT token');
            }

            // Update the user data with the decoded UUID
            const updatedUserData = {
                ...userData,
                id: decoded.userId
            };
            const updatedUserDataWithEmail = updatedUserData as IUserDataEntity & { email?: string };

            // Re-check email whitelist on every request to ensure access is still valid
            // Note: IUserDataEntity doesn't have email, but we check if it exists for safety
            if (updatedUserDataWithEmail.email) {
                const whitelistCheck = await this.isEmailWhitelistedAsync(updatedUserDataWithEmail.email);
                if (whitelistCheck.whitelistEnabled && !whitelistCheck.allowed) {
                    logger.warn('Access denied: User email no longer in whitelist', {
                        userId: updatedUserData.id,
                        username: updatedUserData.username,
                        email: updatedUserDataWithEmail.email
                    });
                    throw new Error('Access denied: Your email address is no longer authorized to access this application.');
                }
            }

            return new AuthenticatedUser(updatedUserData);
        } catch (error) {
            logger.error('Error verifying JWT token:', { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }

    public async setWelcomeMessageStatus(userId: string): Promise<boolean> {
        try {
            const dbService = await this.dbServicePromise;
            const userProfile = await dbService.getUserProfileAsync(userId);
            Contract.assertNotNullLike(userProfile, `No user profile found for userId ${userId}`);
            await dbService.updateUserProfileAsync(userId, {
                showWelcomeMessage: false
            });
            // Invalidate cache since user data changed
            this.invalidateUserCache(userId);
            return true;
        } catch (error) {
            logger.error('Error setting showWelcomeMessage status:', { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }

    /**
     * • Unlimited username changes during the first week (7 days) after account creation.
     * • After that, a 1‑month (30‑days) cooldown between changes.
     */
    public async canChangeUsernameAsync(userId: string): Promise<{
        canChange: boolean;
        message?: string;
        nextChangeAllowedAt?: string; // ISO timestamp when they can change again
        typeOfMessage: string | null;
    }> {
        try {
            const dbService = await this.dbServicePromise;
            const userProfile = await dbService.getUserProfileAsync(userId);
            Contract.assertNotNullLike(userProfile, `No user profile found for userId ${userId}`);

            if (userProfile.needsUsernameChange) {
                return {
                    canChange: true,
                    message: 'You are required to change your username.',
                    typeOfMessage: 'green',
                };
            }

            const now = Date.now();

            const createdAt = new Date(userProfile.createdAt).getTime();
            const lastChange = userProfile.usernameLastUpdatedAt
                ? new Date(userProfile.usernameLastUpdatedAt).getTime()
                : createdAt; // default to account creation if never changed

            const weekInMs = 7 * 24 * 60 * 60 * 1000;   // 7 days
            const monthInMs = 30 * 24 * 60 * 60 * 1000; // 30 days

            const isWithinFirstWeek = now - createdAt < weekInMs;

            // If inside first week always allowed
            if (isWithinFirstWeek) {
                return {
                    canChange: true,
                    message: 'You can change your username freely within the first week',
                    typeOfMessage: 'green'
                };
            }

            // Outside first week enforce 30‑day cooldown
            const nextChangeAllowedAtMs = lastChange + monthInMs;
            if (now < nextChangeAllowedAtMs) {
                const daysRemaining = Math.ceil((nextChangeAllowedAtMs - now) / (1000 * 60 * 60 * 24));
                return {
                    canChange: false,
                    message: `You can change your username again in ${daysRemaining} days`,
                    nextChangeAllowedAt: new Date(nextChangeAllowedAtMs).toISOString(),
                    typeOfMessage: null
                };
            }

            // Cooldown passed allowed
            return {
                canChange: true,
                message: 'You can change your username (available every 30 days)',
                typeOfMessage: 'yellow'
            };
        } catch (error: unknown) {
            const typedError = error as Error;
            logger.error('Error checking username change eligibility:', {
                error: { message: typedError.message, stack: typedError.stack }
            });
            throw error;
        }
    }

    /**
    * Unlimited username changes during the first week (7 days) after account creation.
    * After that, a 1‑month (30‑days) cooldown between changes.
    */
    public async changeUsernameAsync(userId: string, newUsername: string): Promise<{
        success: boolean;
        username?: string;
        message?: string;
        nextChangeAllowedAt?: string; // ISO timestamp when they can change again
        daysRemaining?: number;
    }> {
        try {
            const dbService = await this.dbServicePromise;
            const userProfile = await dbService.getUserProfileAsync(userId);
            Contract.assertNotNullLike(userProfile, `No user profile found for userId ${userId}`);
            const now = Date.now();

            // Check if the new username is the same as the current one
            if (userProfile.username === newUsername) {
                return {
                    success: false,
                    message: 'The new username is the same as your current username.'
                };
            }
            const createdAt = new Date(userProfile.createdAt).getTime();
            const lastChange = userProfile.usernameLastUpdatedAt
                ? new Date(userProfile.usernameLastUpdatedAt).getTime()
                : createdAt; // default to createdAt if never changed

            const weekInMs = 7 * 24 * 60 * 60 * 1000;   // 7 days
            const monthInMs = 30 * 24 * 60 * 60 * 1000; // 30 days
            const isWithinFirstWeek = now - createdAt < weekInMs;

            // Check if this is the user's first username change timeframe
            // Outside the first week → enforce 1‑month cooldown
            const canBypassChangeRestriction = isWithinFirstWeek || userProfile.needsUsernameChange;
            if (!canBypassChangeRestriction) {
                const nextChangeAllowedAtMs = lastChange + monthInMs;
                if (now < nextChangeAllowedAtMs) {
                    const daysRemaining = Math.ceil((nextChangeAllowedAtMs - now) / (1000 * 60 * 60 * 24));
                    logger.error(`GameServer (change-username): User ${userId} must wait ${daysRemaining} more days before changing username again`);
                    return {
                        success: false,
                        message: `You can change your username again in ${daysRemaining} days (on ${new Date(nextChangeAllowedAtMs).toISOString()})`,
                        nextChangeAllowedAt: new Date(nextChangeAllowedAtMs).toISOString(),
                        daysRemaining
                    };
                }
            }

            // Check if the new username is available
            const isUsernameAvailable = await dbService.checkUsernameAvailabilityAsync(newUsername, userId);
            if (!isUsernameAvailable) {
                logger.error(`GameServer (change-username): Username ${newUsername} is already taken`);
                return {
                    success: false,
                    message: 'Username is already taken. Please choose a different username.',
                };
            }

            // Update username and set the timestamp
            await dbService.updateUserProfileAsync(userId, {
                username: newUsername,
                usernameLastUpdatedAt: new Date().toISOString(),
                needsUsernameChange: false,
            });

            // Invalidate cache since user data changed
            this.invalidateUserCache(userId);

            logger.info(`Username for ${userId} changed to ${newUsername}`);

            return {
                success: true,
                username: newUsername,
                message: 'Username successfully changed',
            };
        } catch (error) {
            logger.error('Error changing username:', { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }

    public async changeAvatarAsync(userId: string, newAvatar: string): Promise<{
        success: boolean;
        avatar?: string;
        message?: string;
    }> {
        try {
            const dbService = await this.dbServicePromise;
            const userProfile = await dbService.getUserProfileAsync(userId);
            Contract.assertNotNullLike(userProfile, `No user profile found for userId ${userId}`);

            if (!newAvatar || typeof newAvatar !== 'string') {
                return {
                    success: false,
                    message: 'Avatar invalid'
                };
            }

            await dbService.updateUserProfileAsync(userId, {
                preferences: {
                    ...userProfile.preferences,
                    avatar: newAvatar
                },
            });

            // Invalidate cache since user data changed
            this.invalidateUserCache(userId);

            logger.info(`Avatar for ${userId} changed to ${newAvatar}`);

            return {
                success: true,
                avatar: newAvatar,
                message: 'Avatar successfully changed',
            };
        } catch (error) {
            logger.error('Error changing avatar:', { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }


    /**
 * Authenticate a user via JWT token
 * @param token JWT token
 * @returns The authenticated user or null if authentication failed
 */
    private async authenticateWithTokenAsync(token?: string): Promise<{ id: string; username: string } | null> {
        try {
            const dbService = await this.dbServicePromise;
            if (!token) {
                logger.warn('No token provided to authenticateWithTokenAsync');
                return null;
            }

            const secret = process.env.NEXTAUTH_SECRET;
            Contract.assertTrue(!!secret, 'NEXTAUTH_SECRET environment variable must be set and not empty for authentication to work');

            const decoded = jwt.verify(token, secret) as {
                id?: string;
                name?: string;
                email?: string;
                provider?: string;
                providerId?: string;
            };
            if (!decoded || (!decoded.id)) {
                logger.warn('Invalid JWT token: missing id field', { decoded });
                return null;
            }
            const username = decoded.name;
            const email = decoded.email;
            const _provider = decoded.provider;
            const _providerId = decoded.providerId;

            logger.info('Authenticating user with token', {
                username,
                email: email ? 'present' : 'missing',
                provider: _provider,
                providerId: _providerId
            });

            // Check if email is whitelisted (if whitelist is enabled)
            if (email) {
                const whitelistCheck = await this.isEmailWhitelistedAsync(email);
                if (whitelistCheck.whitelistEnabled && !whitelistCheck.allowed) {
                    logger.warn('Authentication denied: Email not in whitelist', {
                        email,
                        username,
                        provider: _provider
                    });
                    throw new Error('Access denied: Your email address is not authorized to access this application.');
                }
            }

            // Try to find user by email first (since email is now integrated into user profiles)
            let dbUserId = null;
            let userProfile = null;
            if (email) {
                userProfile = await dbService.getUserProfileByEmailAsync(email);
                if (userProfile) {
                    dbUserId = userProfile.id;
                }
            }

            // If we found a user by email, update login time and return
            if (dbUserId && userProfile) {
                // Update the last login time
                await dbService.recordNewLoginAsync(dbUserId);
                return {
                    id: dbUserId,
                    username: userProfile.username
                };
            }

            // If we still haven't found a user, try to find by username as a fallback
            // This handles cases where email is missing but the user profile exists
            // if (!dbUserId && username) {
            //     const cleanedUsername = username.trim()
            //         .replace(/\s+/g, '')
            //         .replace(/[^a-zA-Z0-9_]/g, '');

            //     const existingUser = await dbService.getUserProfileByUsernameAsync(cleanedUsername);
            //     if (existingUser) {
            //         // Found user by username, update email if provided and not already set
            //         if (email && !existingUser.email) {
            //             await dbService.updateUserProfileAsync(existingUser.id, {
            //                 email: email.toLowerCase()
            //             });
            //         }

            //         // Update the last login time
            //         await dbService.recordNewLoginAsync(existingUser.id);
            //         return {
            //             id: existingUser.id,
            //             username: existingUser.username
            //         };
            //     }
            // }

            // Create a new user profile with email integrated
            if (!email) {
                logger.error('Email is required for user creation but not provided in JWT token', {
                    username,
                    decoded: { id: decoded.id, name: decoded.name, email: decoded.email }
                });
                throw new Error('Email is required for user creation');
            }

            const cleanedUsername = username.trim()
                .replace(/\s+/g, '')
                .replace(/[^a-zA-Z0-9_]/g, '');

            logger.info('Creating new user profile', {
                originalUsername: username,
                cleanedUsername,
                email: email.toLowerCase()
            });

            const newUser = {
                id: uuid(),
                username: cleanedUsername,
                email: email.toLowerCase(),
                lastLogin: new Date().toISOString(),
                createdAt: new Date().toISOString(),
                usernameLastUpdatedAt: new Date().toISOString(),
                showWelcomeMessage: true,
                preferences: getDefaultPreferences(),
                needsUsernameChange: false,
                moderation: null,
            };

            // Save the user profile (may modify username if conflict exists)
            const saveResult = await dbService.saveUserProfileAsync(newUser);
            logger.info(`Successfully created new user: ${newUser.id} (${saveResult.username || newUser.username}) with email ${email}`);
            return {
                id: newUser.id,
                username: saveResult.username || newUser.username,
            };
        } catch (error) {
            // This should never happen but if it does its so we don't create two accounts
            if (error.name === 'ConditionalCheckFailedException') {
                // This could happen if there's a race condition while creating user records
                // or if the unique constraints we're enforcing are violated for other reasons
                logger.error('MongoDB conditional check failed during user authentication: ', { error: { message: error.message, stack: error.stack } });
                throw error;
            }
            // This catches both JWT verification errors and database errors
            logger.error('Authentication error:', { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }

    /**
 * Processes moderation logic for a user
 * @param userData User data from database
 * @returns Updated user data with moderation processed
 */
    private async processModerationAsync(userData: IUserProfileDataEntity): Promise<IUserProfileDataEntity> {
        if (!userData.moderation || !userData.moderation.daysRemaining) {
            return userData;
        }
        try {
            const dbService = await this.dbServicePromise;
            Contract.assertNonNegative(userData.moderation.daysRemaining);
            // Check if user has moderation field and it's not null
            if (!userData.moderation.endDate) {
                userData.moderation = {
                    ...userData.moderation,
                    endDate: new Date(Date.now() + userData.moderation.daysRemaining * this.MS_PER_DAY).toISOString(),
                    hasSeen: false,
                    moderationType: ModerationType.Mute
                };
                // Update the user in the database with the new moderation data
                await dbService.updateUserProfileAsync(userData.id, {
                    moderation: userData.moderation
                });

                // Invalidate cache since user data changed
                this.invalidateUserCache(userData.id);

                logger.info(`UserFactory: Initialized moderation end date ${userData.moderation.endDate} with days remaining ${userData.moderation.daysRemaining} for user ${userData.id}`, {
                    userId: userData.id
                });
                return userData;
            }
            // Check if moderation has expired
            const endDate = new Date(userData.moderation.endDate);
            const now = new Date();

            if (now > endDate) {
                userData.moderation = null;
                // Update the user in the database to remove moderation data
                await dbService.updateUserProfileAsync(userData.id, {
                    moderation: null
                });

                // Invalidate cache since user data changed
                this.invalidateUserCache(userData.id);

                logger.info(`UserFactory: Cleared expired moderation for user ${userData.id}`, {
                    userId: userData.id,
                });
            }

            return userData;
        } catch (error) {
            logger.error('Error processing moderation for user:', {
                error: { message: error.message, stack: error.stack },
                userId: userData.id
            });
            throw error;
        }
    }

    /**
     * Updates moderation seen status for a user
     * @param userId The user ID
     * @returns True if update was successful
     */
    public async setModerationSeenAsync(userId: string): Promise<boolean> {
        try {
            const dbService = await this.dbServicePromise;
            const userProfile = await dbService.getUserProfileAsync(userId);
            Contract.assertNotNullLike(userProfile, `No user profile found for userId ${userId}`);

            if (userProfile.moderation) {
                userProfile.moderation.hasSeen = true;
                await dbService.updateUserProfileAsync(userId, {
                    moderation: userProfile.moderation
                });

                // Invalidate cache since user data changed
                this.invalidateUserCache(userId);

                logger.info(`UserFactory: Set moderation as seen for user ${userId}`, { userId: userId });
                return true;
            }

            return false;
        } catch (error) {
            logger.error('Error setting moderation seen status:', {
                error: { message: error.message, stack: error.stack },
                userId
            });
            throw error;
        }
    }

    /**
     * Gets the current email whitelist
     * @returns Array of whitelisted email addresses
     */
    public getEmailWhitelist(): Promise<string[]> {
        return this.getActiveWhitelistAsync();
    }

    /**
     * Checks if an email is whitelisted (public method for external use)
     * @param email The email address to check
     * @returns True if the email is whitelisted, false otherwise
     */
    public async checkEmailWhitelist(email: string): Promise<boolean> {
        const result = await this.isEmailWhitelistedAsync(email);
        return result.allowed;
    }


    private async getGuildMemberAsync(token: string): Promise<{ id: string; name: string }[] | null> {
        try {
            // Decode JWT to extract Discord access token and userId
            const secret = process.env.NEXTAUTH_SECRET;
            if (!secret) {
                logger.error('NEXTAUTH_SECRET not configured');
                return null;
            }

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const decoded = jwt.verify(token, secret) as any;
            const userId = decoded.id;

            if (!userId) {
                logger.warn('No user ID found in JWT token');
                return null;
            }

            // Check cache first
            const cached = UserFactory.guildMemberCache.get(userId);
            if (cached !== undefined) {
                return cached;
            }

            const discordAccessToken = decoded.accessToken;

            if (!discordAccessToken) {
                logger.warn('No Discord access token found in JWT', { decoded });
                return null;
            }

            const guildId = '1441407472601399328';

            const member = await getGuildMemberWithRoleNames(guildId, discordAccessToken);

            const roleNames = member?.roleNames || null;

            if (member) {
                logger.info('Successfully retrieved Discord guild member', {
                    userId: decoded.id,
                    guildId,
                    roles: member.roles?.length || 0
                });
            }

            // Cache the result (even if null to avoid repeated API calls for users without roles)
            if (roleNames !== null) {
                UserFactory.guildMemberCache.set(userId, roleNames);
            }

            return roleNames;
        } catch (error) {
            logger.error('Error getting guild member:', { error: { message: error.message, stack: error.stack } });
            return null;
        }
    }
}