/**
 * migrationHelpers.ts — pure helper functions used by the user-prefs migration
 * script. Lives under server/cosmetics so test/tsconfig.json picks it up without
 * needing to include the scripts/ directory (which has module-level MongoDB
 * initialisation that throws when MONGODB_URI is unset).
 */

import { catalogCache } from './CatalogCache';
import type { ICatalogItem, Slot } from './CatalogTypes';
import { LEGACY_PATH_TO_KEY } from './legacyStorageKeyMap';
import type { Role } from '../utils/RoleUtils';

/**
 * Maps a stored preference value (legacy storage path or opaque key) to the
 * effective ICatalogItem the user should have equipped, applying role gating.
 * Returns the input item if equippable, the firstEquippable fallback otherwise,
 * or undefined if no item exists for this slot+role combination.
 *
 * `storedValue` may be a number at runtime (e.g. legacy cardback id `1` from BSON).
 */
export function resolveEffectiveItem(
    storedValue: string | number | undefined,
    slot: Slot,
    role: Role
): { item: ICatalogItem | undefined; usedFallback: boolean } {
    if (storedValue !== undefined && storedValue !== '') {
        const asString = String(storedValue);
        const direct =
            catalogCache.getByKey(asString) ?? catalogCache.getByStorageKey(asString);
        if (direct && direct.enabled && direct.slot === slot && catalogCache.isEquippableByRole(direct, role)) {
            return { item: direct, usedFallback: false };
        }

        const legacyKey = LEGACY_PATH_TO_KEY[asString];
        if (legacyKey !== undefined) {
            const viaLegacy = catalogCache.getByKey(legacyKey);
            if (
                viaLegacy &&
                viaLegacy.enabled &&
                viaLegacy.slot === slot &&
                catalogCache.isEquippableByRole(viaLegacy, role)
            ) {
                return { item: viaLegacy, usedFallback: false };
            }
        }
    }
    const fallback = catalogCache.firstEquippable(slot, role);
    return { item: fallback, usedFallback: true };
}
