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

/**
 * Fetch guild member information for a specific guild
 * @param guildId - The Discord guild (server) ID
 * @param accessToken - The user's Discord access token
 * @returns Guild member data or null if not a member
 */
export async function getGuildMember(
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
    const member = await getGuildMember(guildId, accessToken);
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
    const member = await getGuildMember(guildId, accessToken);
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
    const member = await getGuildMember(guildId, accessToken);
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

