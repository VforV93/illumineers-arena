/**
 * Discord API utility functions for backend server
 */

import axios from 'axios';
import { logger } from '../../logger';
import type { DiscordRoleName } from './variables';
import { ROLES_NAMES } from './variables';
import { Role } from '../RoleUtils';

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
    roleNames: { id: string; name: Role }[];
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
            if (error.response?.status === 401) {
                logger.warn('Discord API 401: access token expired or invalid; user should re-login', {
                    status: 401,
                    guildId
                });
            } else {
                logger.error('Discord API error', {
                    status: error.response?.status,
                    statusText: error.response?.statusText,
                    guildId
                });
            }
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

// `_getGuildRoles` and the legacy role-fetching logic that used to live in this
// file have been moved to `discord-roles-legacy.ts` to keep `discord.ts` focused
// while preserving the old implementation for future reference.

/**
 * Map role IDs to role names
 * @param roleIds - Array of role IDs to map
 * @param roles - Array of Discord role objects
 * @returns Array of objects with id and name
 */
function _mapRoleIdsToNames(
    roleIds: string[],
    roles: DiscordRoleName[]
): { id: string; name: Role }[] {
    const roleMap = new Map(roles.map((role) => [role.id, role.name]));

    return roleIds
        .map((id) => ({
            id,
            name: roleMap.get(id) as Role || Role.Common
        }))
        .filter((role) => role.name !== Role.Common.toString() || roleIds.includes(role.id));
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
): Promise<DiscordGuildMemberWithRoleNames | null> {
    const member = await _getGuildMember(guildId, accessToken);
    if (!member) {
        return null;
    }

    const roleNames = _mapRoleIdsToNames(member.roles, ROLES_NAMES);

    return {
        ...member,
        roleNames
    };
}

