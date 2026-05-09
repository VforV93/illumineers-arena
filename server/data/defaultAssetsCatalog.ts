import type { IAssetCatalogEntity } from '../services/MongoDBInterfaces';
import { Role } from '../utils/RoleUtils';

const COMMON_ROLES: Role[] = [Role.Common, Role.Legendary, Role.Enchanted, Role.Iconic, Role.SuperMod, Role.Bot];
const PREMIUM_ROLES: Role[] = [Role.Legendary, Role.Enchanted, Role.Iconic, Role.SuperMod, Role.Bot];

const COMMON_AVATAR_COUNT = 12;
const LEGENDARY_AVATAR_COUNT = 28;

const DEFAULT_CARDBACKS: { id: string; label: string }[] = [
    { id: '1', label: 'Default' },
    { id: '2', label: 'Reverse' },
    { id: '3', label: 'Reign of the Jaffar' },
    { id: '4', label: 'Azurite Sea' },
    { id: '5', label: 'Ursula returns' },
    { id: '6', label: 'Whispers in the Well' },
    { id: '7', label: 'Winterspell' },
];

/**
 * Builds the canonical default-catalog used by both the seed script and the
 * "refresh assets" admin endpoint. Idempotent: callers upsert by `id` so it's
 * safe to run repeatedly.
 */
export function buildDefaultAssetsCatalog(now: string = new Date().toISOString()): IAssetCatalogEntity[] {
    const assets: IAssetCatalogEntity[] = [];

    for (let i = 1; i <= COMMON_AVATAR_COUNT; i++) {
        const id = `common/profile-${i}`;
        assets.push({
            id,
            type: 'profile',
            order: i,
            storageKey: id,
            allowedRoles: COMMON_ROLES,
            redeemable: false,
            enabled: true,
            createdAt: now,
        });
    }

    for (let i = 1; i <= LEGENDARY_AVATAR_COUNT; i++) {
        const id = `legendary/profile-${i}`;
        assets.push({
            id,
            type: 'profile',
            order: COMMON_AVATAR_COUNT + i,
            storageKey: id,
            allowedRoles: PREMIUM_ROLES,
            redeemable: false,
            enabled: true,
            createdAt: now,
        });
    }

    DEFAULT_CARDBACKS.forEach((cb, idx) => {
        // Cardback '1' is open to every role; the rest match the legacy paid-tier gate.
        const allowedRoles = cb.id === '1' ? COMMON_ROLES : PREMIUM_ROLES;
        assets.push({
            id: cb.id,
            type: 'cardback',
            order: idx + 1,
            storageKey: cb.id,
            label: cb.label,
            allowedRoles,
            redeemable: false,
            enabled: true,
            createdAt: now,
        });
    });

    return assets;
}
