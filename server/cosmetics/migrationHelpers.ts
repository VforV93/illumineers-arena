/**
 * migrationHelpers.ts — pure helper functions used by the user-prefs migration
 * script. Lives under server/cosmetics so test/tsconfig.json picks it up without
 * needing to include the scripts/ directory (which has module-level MongoDB
 * initialisation that throws when MONGODB_URI is unset).
 */

import { catalogCache } from './CatalogCache';
import type { ICatalogItem, Slot } from './CatalogTypes';
import type { Role } from '../utils/RoleUtils';

/**
 * Maps a stored preference value (legacy storage path or opaque key) to the
 * effective ICatalogItem the user should have equipped, applying role gating.
 * Returns the input item if equippable, the firstEquippable fallback otherwise,
 * or undefined if no item exists for this slot+role combination.
 */
export function resolveEffectiveItem(
    storedValue: string | undefined,
    slot: Slot,
    role: Role
): { item: ICatalogItem | undefined; usedFallback: boolean } {
    if (storedValue !== undefined && storedValue !== '') {
        const direct = catalogCache.getByKey(storedValue) ?? catalogCache.getByStorageKey(storedValue);
        if (direct && direct.enabled && direct.slot === slot && catalogCache.isEquippableByRole(direct, role)) {
            return { item: direct, usedFallback: false };
        }
    }
    const fallback = catalogCache.firstEquippable(slot, role);
    return { item: fallback, usedFallback: true };
}
