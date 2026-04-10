import type { User } from './User';
import { AuthenticatedUser } from './User';
import { logger } from '../../logger';
import jwt from 'jsonwebtoken';
import axios from 'axios';
import * as Contract from '../../game/core/utils/Contract';
import type { IUserDataEntity, IUserProfileDataEntity, UserPreferences } from '../../services/MongoDBInterfaces';
import { getMongoDbServiceAsync } from '../../services/MongoDBService';
import { ModerationType } from '../../services/MongoDBInterfaces';
import { getGuildMemberWithRoleNames } from '../discord/discord';
import { InMemoryCache } from '../cache/InMemoryCache';
import { Role, RoleSource } from '../RoleUtils';
import { selectHighestPriorityRole } from '../RoleUtils';
import { GUILD_ID } from '../discord/variables';

const getDefaultSoundPreferences = () => ({
    muteAllSound: false,
    muteCardAndButtonClickSound: false,
    muteChatSound: false,
    muteYourTurn: false,
    muteOpponentFoundSound: false,
});

const getDefaultPreferences = (): UserPreferences => ({
    avatar: 'common/profile-1',
    cardback: '1',
    sound: getDefaultSoundPreferences()
});

/**
 * Factory class responsible for creating the appropriate User instance
 * based on authentication status and data
 */
export class UserFactory {
    private dbServicePromise = getMongoDbServiceAsync();
    private readonly MS_PER_DAY = 24 * 60 * 60 * 1000;

    // Cache for Discord guild member roles (5 minute TTL - roles don't change frequently)
    // Caches both roles (array) and null (user not in guild) to avoid repeated API calls
    private static readonly guildMemberCache = new InMemoryCache<{ id: string; name: Role }[] | null>(5 * 60 * 1000);

    private normalizeEmail(email?: string): string | null {
        if (!email) {
            return null;
        }

        const normalizedEmail = email.toLowerCase().trim();
        return normalizedEmail.length > 0 ? normalizedEmail : null;
    }

    private async getActiveWhitelistAsync(): Promise<string[]> {
        const dbService = await this.dbServicePromise;

        if (!dbService) {
            logger.warn('MongoDB service unavailable; email whitelist cannot be loaded');
            return [];
        }

        const whitelistEntries = await dbService.getEmailWhitelistAsync();

        const whitelist = whitelistEntries
            .map((entry) => this.normalizeEmail(entry.email))
            .filter((email): email is string => !!email);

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
     * @returns A Promise that resolves to a User instance (Authenticated)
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

            // Fetch from database
            let userData = await dbService.getUserProfileAsync(basicUser.id);

            if (!userData) {
                logger.error(`User profile not found for authenticated user ${basicUser.id}`);
                throw new Error(`User profile not found for authenticated user ${basicUser.id}`);
            }

            // Check Ko-fi subscription expiry — downgrade if paid period has ended
            userData = await this.checkKofiExpiryAsync(userData);

            // Discord role sync (fallback for Discord users without Ko-fi)
            if (this.shouldSyncDiscordRole(userData)) {
                // Treat as "first login" only when the user has NEVER had a Discord sync, not
                // merely when roleSource happens to be Default. Ko-fi expiry also resets roleSource
                // to Default, so using roleSource here would incorrectly block-await the sync and
                // re-fetch userData (hiding the just-applied expiry downgrade) for any returning
                // Discord subscriber whose paid period just lapsed.
                const isFirstLogin = !userData.lastDiscordRoleSyncAt && (userData.provider === 'discord' || userData.id?.startsWith('discord_'));
                const syncPromise = this.syncDiscordRoleAsync(token, userData);
                if (isFirstLogin) {
                    await syncPromise;
                    userData = await dbService.getUserProfileAsync(basicUser.id);
                } else {
                    syncPromise.catch((err) =>
                        logger.error('Background Discord role sync failed', { userId: userData.id, error: err instanceof Error ? err.message : String(err) })
                    );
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
    public async verifyTokenAndCreateAuthenticatedUser(token: string, userData: IUserDataEntity): Promise<AuthenticatedUser | null> {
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

    public async changeCardbackAsync(userId: string, newCardback: string): Promise<{
        success: boolean;
        cardback?: string;
        message?: string;
    }> {
        try {
            const dbService = await this.dbServicePromise;
            const userProfile = await dbService.getUserProfileAsync(userId);
            Contract.assertNotNullLike(userProfile, `No user profile found for userId ${userId}`);

            await dbService.updateUserProfileAsync(userId, {
                preferences: {
                    ...userProfile.preferences,
                    cardback: newCardback
                },
            });

            logger.info(`Cardback for ${userId} changed to ${newCardback}`);

            return {
                success: true,
                cardback: newCardback,
                message: 'Cardback successfully changed',
            };
        } catch (error) {
            logger.error('Error changing cardback:', { error: { message: error.message, stack: error.stack } });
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
            const provider = decoded.provider;
            const _providerId = decoded.providerId;

            logger.info('Authenticating user with token', {
                username,
                email: email ? 'present' : 'missing',
                provider,
                providerId: _providerId
            });

            // Check if email is whitelisted (if whitelist is enabled)
            const whitelistCheck = await this.isEmailWhitelistedAsync(email ?? '');
            if (whitelistCheck.whitelistEnabled && !whitelistCheck.allowed) {
                logger.warn('Authentication denied: Email not in whitelist or missing where required', {
                    email: email ? 'present' : 'missing',
                    username,
                    provider,
                });
                throw new Error('Access denied: Your email address is not authorized to access this application.');
            }

            // Look up user by decoded.id (stable OAuth identifier, never changes)
            let userProfile = null;
            if (decoded.id) {
                userProfile = await dbService.getUserProfileAsync(decoded.id);
            }

            if (userProfile) {
                await dbService.recordNewLoginAsync(userProfile.id);
                return {
                    id: userProfile.id,
                    username: userProfile.username
                };
            }

            const cleanedUsername = (username ?? '').trim()
                .replace(/\s+/g, '')
                .replace(/[^a-zA-Z0-9_]/g, '');

            if (!cleanedUsername) {
                logger.error('Username is required for user creation but not provided in JWT token', {
                    decoded: { id: decoded.id, name: decoded.name, email: decoded.email }
                });
                throw new Error('Username is required for user creation');
            }

            // Create a new user profile (decoded.id is stable; email optional for providers like Discord).
            // Ko-fi email is NOT auto-linked here — users must link it explicitly from the Preferences > Ko-fi
            // tab to avoid accidentally crediting a Ko-fi purchase to the wrong account when two people
            // share the same email (or to prevent a duplicate-key crash on first login if another user
            // linked the same email first).
            const newUserId = decoded.id;
            const newUser = {
                id: newUserId,
                username: cleanedUsername,
                ...(email && { email: email.toLowerCase() }),
                lastLogin: new Date().toISOString(),
                createdAt: new Date().toISOString(),
                usernameLastUpdatedAt: new Date().toISOString(),
                showWelcomeMessage: true,
                preferences: getDefaultPreferences(),
                needsUsernameChange: false,
                moderation: null,
                role: Role.Common,
                roleSource: RoleSource.Default,
                roleProtected: false,
                provider: provider || 'discord',
            };

            // Save the user profile (may modify username if conflict exists)
            const saveResult = await dbService.saveUserProfileAsync(newUser);
            logger.info(`Successfully created new user: ${newUser.id} (${saveResult.username || newUser.username})${email ? ` with email ${email}` : ' (no email)'}`);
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


    private async getGuildMemberAsync(token: string): Promise<{ id: string; name: Role }[] | null> {
        let userId: string | undefined;
        try {
            // Decode JWT to extract Discord access token and userId
            const secret = process.env.NEXTAUTH_SECRET;
            Contract.assertTrue(!!secret, 'NEXTAUTH_SECRET environment variable must be set and not empty for authentication to work');

            const decoded = jwt.verify(token, secret) as { id: string; accessToken: string; provider?: string };

            // Only Discord users can have guild membership
            if (decoded.provider !== 'discord' && !decoded.id?.startsWith('discord_')) {
                return null;
            }

            userId = decoded.id;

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

            const member = await getGuildMemberWithRoleNames(GUILD_ID, discordAccessToken);

            const roleNames = member?.roleNames || null;

            if (member) {
                logger.info('Successfully retrieved Discord guild member', {
                    userId: decoded.id,
                    GUILD_ID,
                    roles: member.roles?.length || 0
                });
            }

            // Cache the result (including null for users not in guild) to avoid repeated API calls
            UserFactory.guildMemberCache.set(userId, roleNames);

            return roleNames;
        } catch (error) {
            // Discord 401 = access token expired or revoked; force re-login so user gets a fresh token
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                if (userId) {
                    UserFactory.guildMemberCache.delete(userId);
                }
                logger.warn('Discord access token expired or invalid; user must re-login', { userId });
                throw error;
            }
            logger.error('Error getting guild member:', { error: { message: error.message, stack: error.stack } });
            return null;
        }
    }

    /**
     * Determines if Discord role sync should run for this user.
     * Only syncs for Discord users whose role is not Ko-fi-sourced or admin-protected,
     * and only if enough time has passed since the last sync.
     */
    private shouldSyncDiscordRole(userData: IUserProfileDataEntity): boolean {
        // Only Discord users
        if (userData.provider !== 'discord' && !userData.id?.startsWith('discord_')) {
            return false;
        }

        // Don't overwrite admin-protected roles
        if (userData.roleProtected) {
            return false;
        }

        // Don't overwrite Ko-fi-sourced roles
        if (userData.roleSource === RoleSource.Kofi) {
            return false;
        }

        // Throttle: only sync if last sync was more than 1 hour ago
        if (userData.lastDiscordRoleSyncAt) {
            const lastSync = new Date(userData.lastDiscordRoleSyncAt).getTime();
            const ONE_HOUR = 60 * 60 * 1000;
            if (Date.now() - lastSync < ONE_HOUR) {
                return false;
            }
        }

        return true;
    }

    /**
     * Syncs Discord guild roles to MongoDB. Called in background (non-blocking)
     * for existing users, or blocking for first-login Discord users.
     */
    private async syncDiscordRoleAsync(token: string, userData: IUserProfileDataEntity): Promise<void> {
        const dbService = await this.dbServicePromise;
        const roleNames = await this.getGuildMemberAsync(token);
        const discordRole = selectHighestPriorityRole(roleNames);

        const updates: Partial<IUserProfileDataEntity> = {
            lastDiscordRoleSyncAt: new Date().toISOString(),
        };

        if (discordRole !== userData.role) {
            updates.role = discordRole;
            updates.roleSource = RoleSource.DiscordSync;
            updates.roleUpdatedAt = new Date().toISOString();
            logger.info('Discord sync updated user role', {
                userId: userData.id,
                oldRole: userData.role,
                newRole: discordRole,
            });
        }

        await dbService.updateUserProfileAsync(userData.id, updates);
    }

    /**
     * Checks if a Ko-fi subscription has expired and downgrades the role to Common.
     * Called on every login to enforce subscription expiry.
     *
     * Policy:
     *   - Only Kofi-sourced roles are affected (other sources manage themselves).
     *   - Users with no `expiresAt` are left alone — that represents an actively
     *     paying subscriber (a fresh payment clears `expiresAt`).
     *   - Once `expiresAt` has passed we downgrade to Common regardless of
     *     `isActive`. The `isActive` flag alone is not a valid reason to keep
     *     the tier: a bug in the webhook path could leave `isActive: true` on
     *     a user whose paid period has already lapsed, and the login path is
     *     the last line of defense.
     */
    private async checkKofiExpiryAsync(userData: IUserProfileDataEntity): Promise<IUserProfileDataEntity> {
        if (userData.roleSource !== RoleSource.Kofi) {
            return userData;
        }
        if (!userData.kofiData?.expiresAt) {
            return userData;
        }

        const expiresAt = new Date(userData.kofiData.expiresAt).getTime();
        if (Date.now() < expiresAt) {
            return userData;
        }

        // Paid period has expired — downgrade to Common
        const dbService = await this.dbServicePromise;
        const updatedKofiData = { ...userData.kofiData, expiresAt: undefined };
        await dbService.updateUserProfileAsync(userData.id, {
            role: Role.Common,
            roleSource: RoleSource.Default,
            roleUpdatedAt: new Date().toISOString(),
            kofiData: updatedKofiData,
        });

        logger.info('Ko-fi subscription expired, downgraded to Common', { userId: userData.id });
        return { ...userData, role: Role.Common, roleSource: RoleSource.Default, kofiData: updatedKofiData };
    }
}