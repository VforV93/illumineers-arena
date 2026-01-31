/**
 * Discord API utility functions for backend server
 */

import axios from 'axios';
import { logger } from '../logger';

const DISCORD_API_BASE = 'https://discord.com/api/v10';

export interface DiscordGuildMember {
    user?: {
        id: string;
        username: string;
        discriminator: string;
        avatar: string | null;
        global_name?: string | null;
    };
    nick?: string | null;
    roles: string[];
    joined_at: string;
    premium_since?: string | null;
    deaf: boolean;
    mute: boolean;
    pending?: boolean;
    permissions?: string;
    communication_disabled_until?: string | null;
}

export interface DiscordRole {
    id: string;
    name: string;
    color: number;
    hoist: boolean;
    icon?: string | null;
    unicode_emoji?: string | null;
    position: number;
    permissions: string;
    managed: boolean;
    mentionable: boolean;
    tags?: {
        bot_id?: string;
        integration_id?: string;
        premium_subscriber?: null;
    };
}

export interface DiscordGuildMemberWithRoleNames extends Omit<DiscordGuildMember, 'roles'> {
    roles: string[];
    roleNames: { id: string; name: string }[];
}

/**
 * Fetch guild member information for a specific guild
 * @param guildId - The Discord guild (server) ID
 * @param accessToken - The user's Discord access token
 * @returns Guild member data or null if not a member
 */
async function _getGuildMember(
    guildId: string,
    accessToken: string
): Promise<DiscordGuildMember | null> {
    try {
        const response = await axios.get(
            `${DISCORD_API_BASE}/users/@me/guilds/${guildId}/member`,
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            if (error.response?.status === 404) {
                // User is not a member of this guild
                logger.info('User is not a member of guild', { guildId });
                return null;
            }
            logger.error('Discord API error', {
                status: error.response?.status,
                statusText: error.response?.statusText,
                guildId
            });
        } else {
            logger.error('Error fetching guild member', { error, guildId });
        }
        throw error;
    }
}

/**
 * Check if user is a member of a specific guild
 * @param guildId - The Discord guild (server) ID
 * @param accessToken - The user's Discord access token
 * @returns true if user is a member, false otherwise
 */
export async function isGuildMember(
    guildId: string,
    accessToken: string
): Promise<boolean> {
    const member = await _getGuildMember(guildId, accessToken);
    return member !== null;
}

/**
 * Check if user has any of the specified roles in a guild
 * @param guildId - The Discord guild (server) ID
 * @param roleIds - Array of Discord role IDs to check
 * @param accessToken - The user's Discord access token
 * @returns true if user has any of the specified roles
 */
export async function hasAnyRole(
    guildId: string,
    roleIds: string[],
    accessToken: string
): Promise<boolean> {
    const member = await _getGuildMember(guildId, accessToken);
    if (!member) {
        return false;
    }

    return roleIds.some((roleId) => member.roles.includes(roleId));
}

/**
 * Check if user has all of the specified roles in a guild
 * @param guildId - The Discord guild (server) ID
 * @param roleIds - Array of Discord role IDs to check
 * @param accessToken - The user's Discord access token
 * @returns true if user has all of the specified roles
 */
export async function hasAllRoles(
    guildId: string,
    roleIds: string[],
    accessToken: string
): Promise<boolean> {
    const member = await _getGuildMember(guildId, accessToken);
    if (!member) {
        return false;
    }

    return roleIds.every((roleId) => member.roles.includes(roleId));
}

/**
 * Get user's Discord info from access token
 * @param accessToken - The user's Discord access token
 * @returns Discord user information
 */
export async function getDiscordUser(accessToken: string) {
    try {
        const response = await axios.get(
            `${DISCORD_API_BASE}/users/@me`,
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            }
        );

        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            logger.error('Discord API error getting user', {
                status: error.response?.status,
                statusText: error.response?.statusText
            });
        } else {
            logger.error('Error fetching Discord user', { error });
        }
        throw error;
    }
}

/**
 * Fetch all roles for a Discord guild
 * @param guildId - The Discord guild (server) ID
 * @param accessToken - The user's Discord access token or bot token
 * @param isBotToken - Whether the token is a bot token (uses "Bot" prefix instead of "Bearer")
 * @returns Array of role objects
 */
async function _getGuildRoles(
    guildId: string,
    accessToken: string,
    isBotToken = false
): Promise<DiscordRole[]> {
    try {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        const authHeader = isBotToken ? `Bot ${accessToken}` : `Bearer ${accessToken}`;
        const response = await axios.get(
            `${DISCORD_API_BASE}/guilds/${guildId}/roles`,
            {
                headers: {
                    Authorization: authHeader,
                },
            }
        );

        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            const status = error.response?.status;
            const statusText = error.response?.statusText;
            const errorData = error.response?.data;

            // Provide more specific error messages
            if (status === 401) {
                logger.error('Discord API authentication failed - invalid token', {
                    status,
                    statusText,
                    guildId,
                    isBotToken,
                    hint: isBotToken
                        ? 'Check if bot token is valid and bot is in the guild'
                        : 'Check if user access token is valid and has permissions'
                });
            } else if (status === 403) {
                logger.error('Discord API forbidden - missing permissions', {
                    status,
                    statusText,
                    guildId,
                    isBotToken,
                    errorData,
                    hint: isBotToken
                        ? 'Bot may need "View Server" or "Manage Roles" permission'
                        : 'User token may not have permission to view guild roles'
                });
            } else if (status === 404) {
                logger.error('Discord API not found - guild or bot not found', {
                    status,
                    statusText,
                    guildId,
                    isBotToken,
                    hint: isBotToken
                        ? 'Bot may not be in the guild'
                        : 'Guild ID may be incorrect'
                });
            } else {
                logger.error('Discord API error fetching guild roles', {
                    status,
                    statusText,
                    guildId,
                    isBotToken,
                    errorData
                });
            }
        } else {
            logger.error('Error fetching guild roles', { error, guildId, isBotToken });
        }
        throw error;
    }
}

/**
 * Map role IDs to role names
 * @param roleIds - Array of role IDs to map
 * @param roles - Array of Discord role objects
 * @returns Array of objects with id and name
 */
function _mapRoleIdsToNames(
    roleIds: string[],
    roles: DiscordRole[]
): { id: string; name: string }[] {
    const roleMap = new Map(roles.map((role) => [role.id, role.name]));

    return roleIds
        .map((id) => ({
            id,
            name: roleMap.get(id) || 'Unknown Role'
        }))
        .filter((role) => role.name !== 'Unknown Role' || roleIds.includes(role.id));
}

/**
 * Get guild member information with role names mapped
 * @param guildId - The Discord guild (server) ID
 * @param accessToken - The user's Discord access token
 * @param botToken - Optional bot token to use for fetching roles (recommended, as user tokens often lack permissions)
 * @returns Guild member data with role names or null if not a member
 */
export async function getGuildMemberWithRoleNames(
    guildId: string,
    accessToken: string,
    botToken?: string
): Promise<DiscordGuildMemberWithRoleNames | null> {
    try {
        // Fetch member data first
        const member = await _getGuildMember(guildId, accessToken);
        if (!member) {
            return null;
        }

        // Try to fetch roles - first with bot token if available, then fallback to user token
        let roles: DiscordRole[] = [];
        let rolesFetched = false;

        if (botToken) {
            try {
                logger.debug('Attempting to fetch guild roles with bot token', { guildId });
                roles = await _getGuildRoles(guildId, botToken, true);
                rolesFetched = true;
                logger.debug('Successfully fetched guild roles with bot token', {
                    guildId,
                    roleCount: roles.length
                });
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    const status = error.response?.status;
                    // If bot token fails (404 = bot not in guild, 401 = invalid token, 403 = no permissions)
                    // Try falling back to user token
                    if (status === 404 || status === 401 || status === 403) {
                        logger.warn('Bot token failed to fetch roles, trying user access token', {
                            guildId,
                            status,
                            botError: error.response?.data
                        });
                        try {
                            roles = await _getGuildRoles(guildId, accessToken, false);
                            rolesFetched = true;
                            logger.debug('Successfully fetched guild roles with user access token', {
                                guildId,
                                roleCount: roles.length
                            });
                        } catch (userTokenError) {
                            if (axios.isAxiosError(userTokenError)) {
                                logger.warn('Could not fetch guild roles with user token either', {
                                    guildId,
                                    status: userTokenError.response?.status,
                                    statusText: userTokenError.response?.statusText,
                                    errorData: userTokenError.response?.data
                                });
                            } else {
                                logger.warn('Could not fetch guild roles with user token', {
                                    guildId,
                                    error: userTokenError instanceof Error ? userTokenError.message : String(userTokenError)
                                });
                            }
                        }
                    } else {
                        // Re-throw unexpected errors
                        throw error;
                    }
                } else {
                    throw error;
                }
            }
        } else {
            // No bot token, try with user token
            try {
                logger.debug('No bot token provided, using user access token', { guildId });
                roles = await _getGuildRoles(guildId, accessToken, false);
                rolesFetched = true;
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    logger.warn('Could not fetch guild roles with user access token', {
                        guildId,
                        status: error.response?.status,
                        statusText: error.response?.statusText,
                        errorData: error.response?.data
                    });
                } else {
                    logger.warn('Could not fetch guild roles', {
                        guildId,
                        error: error instanceof Error ? error.message : String(error)
                    });
                }
            }
        }

        const roleNames = _mapRoleIdsToNames(member.roles, roles);

        if (!rolesFetched && member.roles.length > 0) {
            logger.warn('Member has roles but role names could not be fetched', {
                guildId,
                roleCount: member.roles.length,
                hasBotToken: !!botToken,
                hint: botToken
                    ? 'Bot may not be in the guild. Add the bot to the Discord server or ensure the bot token is valid.'
                    : 'Consider adding DISCORD_BOT_TOKEN to your environment variables and adding the bot to the guild.'
            });
        }

        return {
            ...member,
            roleNames
        };
    } catch (error) {
        logger.error('Error fetching guild member with role names', { error, guildId });
        throw error;
    }
}

