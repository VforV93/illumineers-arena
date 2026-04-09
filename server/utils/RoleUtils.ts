export enum Role {
    Common = 'Common',
    Legendary = 'Legendary',
    Enchanted = 'Enchanted',
    Iconic = 'Iconic',
    SuperMod = 'SuperMod',
}

export enum RoleSource {
    Default = 'default',
    DiscordSync = 'discord_sync',
    Admin = 'admin',
    Kofi = 'kofi',
}

// Map Ko-fi tier names to app roles
// These tier names must match exactly what's configured in Ko-fi
const KOFI_TIER_MAP: Record<string, Role> = {
    'Legendary': Role.Legendary,
    'Enchanted': Role.Enchanted,
    // TODO: Replace with actual tier names from Ko-fi dashboard
};

export const mapKofiTierToRole = (tierName: string | null, amount?: string): Role => {
    if (tierName && KOFI_TIER_MAP[tierName]) {
        return KOFI_TIER_MAP[tierName];
    }
    // Fallback: map by amount for one-time donations
    const numAmount = parseFloat(amount || '0');
    // if (numAmount >= 10) return Role.Enchanted;
    // if (numAmount >= 3) return Role.Legendary;
    return Role.Common;
};

const ROLE_PRIORITY: Record<keyof typeof Role, number> = {
    [Role.SuperMod]: 0,
    [Role.Iconic]: 1,
    [Role.Enchanted]: 2,
    [Role.Legendary]: 3,
    [Role.Common]: 4,
};
const _allowedRoles: Role[] = [Role.SuperMod, Role.Iconic, Role.Enchanted, Role.Legendary, Role.Common];
const _defaultRole: Role = Role.Common;

/**
 * Selects the highest priority role from a list of role names
 * @param roleNames Array of role objects with id and name properties
 * @returns The highest priority role from the allowed roles, or default role if none found
 */
export const selectHighestPriorityRole = (roleNames: { id: string; name: Role }[] | null): Role => {
    if (!roleNames || roleNames.length === 0) {
        return _defaultRole;
    }

    // Filter to only include allowed roles and sort by priority
    const filteredRoles = roleNames
        .filter((role) => _allowedRoles.includes(role.name as Role))
        .sort((a, b) => {
            const priorityA = ROLE_PRIORITY[a.name] ?? 999;
            const priorityB = ROLE_PRIORITY[b.name] ?? 999;
            return priorityA - priorityB;
        });

    // Use the first (highest priority) role, or default to 'Common'
    if (filteredRoles.length > 0) {
        return filteredRoles[0].name as Role;
    }

    return _defaultRole;
};

/**
 * Checks if the given role is permitted to handle card variants
 * @param role The role to check
 * @returns True if the role is permitted to handle card variants, false otherwise
 */
export const checkVariantCardsPermitted = (role: Role): boolean => {
    return role === Role.SuperMod || role === Role.Iconic || role === Role.Enchanted;
};

/**
 * Validates and returns an appropriate avatar and cardback based on the user's role
 * @param avatar The avatar string to validate
 * @param cardback The cardback string to validate
 * @param role The user's role
 * @returns The validated avatar and cardback strings
 */
export const validatepreferencesForRole = (avatar: string, cardback: string, role: Role): { avatar: string; cardback: string } => {
    const avatarToUse = avatar.startsWith('legendary/') && role === Role.Common ? 'common/profile-1' : avatar;

    const cardbackToUse = role === Role.Common ? '1' : cardback;

    return { avatar: avatarToUse, cardback: cardbackToUse };
};