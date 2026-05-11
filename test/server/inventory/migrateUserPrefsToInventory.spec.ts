/**
 * migrateUserPrefsToInventory.spec.ts
 *
 * Unit tests for resolveEffectiveItem (the migration's pure mapping helper).
 * Live-Mongo migration paths are exercised manually via npm run migrate:user-prefs.
 */

import { resolveEffectiveItem } from '../../../server/cosmetics/migrationHelpers';
import { catalogCache } from '../../../server/cosmetics/CatalogCache';
import { Role } from '../../../server/utils/RoleUtils';
import type { ICatalogItem } from '../../../server/cosmetics/CatalogTypes';
import { CatalogItemRarity } from '../../../server/cosmetics/CatalogTypes';

describe('resolveEffectiveItem', () => {
    const items: ICatalogItem[] = [
        { key: 'avatar.common.115_tfc', slot: 'avatar', rarity: CatalogItemRarity.Common, tags: [], assets: { storageKey: 'avatar/common/115_tfc/avatar.webp' }, enabled: true, roleGrants: [Role.Common, Role.Legendary], displayOrder: 1, createdAt: '2026-01-01' },
        { key: 'avatar.legendary.001', slot: 'avatar', rarity: CatalogItemRarity.Legendary, tags: [], assets: { storageKey: 'avatar/legendary/70_tfc/avatar.webp' }, enabled: true, roleGrants: [Role.Legendary], displayOrder: 13, createdAt: '2026-01-01' },
        { key: 'avatar.disabled', slot: 'avatar', rarity: CatalogItemRarity.Common, tags: [], assets: { storageKey: 'avatar/disabled.webp' }, enabled: false, roleGrants: [Role.Common, Role.Legendary], displayOrder: 99, createdAt: '2026-01-01' },
    ];

    beforeEach(() => {
        catalogCache._replaceForTesting(items);
    });

    afterEach(() => {
        catalogCache._replaceForTesting([]);
    });

    it('M-1: returns the stored item when valid, enabled, and role-permitted', () => {
        const result = resolveEffectiveItem('avatar/common/115_tfc/avatar.webp', 'avatar', Role.Common);
        if (!result.item) {
            fail('expected item');
            return;
        }
        expect(result.item.key).toBe('avatar.common.115_tfc');
        expect(result.usedFallback).toBe(false);
    });

    it('M-2: opaque key input resolves the same item as legacy storageKey input', () => {
        const a = resolveEffectiveItem('avatar.common.115_tfc', 'avatar', Role.Common);
        const b = resolveEffectiveItem('avatar/common/115_tfc/avatar.webp', 'avatar', Role.Common);
        expect(a.item?.key).toBe(b.item?.key);
    });

    it('M-3: falls back when stored item is disabled', () => {
        const result = resolveEffectiveItem('avatar/disabled.webp', 'avatar', Role.Common);
        expect(result.usedFallback).toBe(true);
        expect(result.item?.key).toBe('avatar.common.115_tfc');
    });

    it('M-4: falls back when role no longer permits the stored item', () => {
        const result = resolveEffectiveItem('avatar/legendary/70_tfc/avatar.webp', 'avatar', Role.Common);
        expect(result.usedFallback).toBe(true);
        expect(result.item?.key).toBe('avatar.common.115_tfc');
    });

    it('M-5: falls back when stored value is missing entirely', () => {
        const result = resolveEffectiveItem(undefined, 'avatar', Role.Common);
        expect(result.usedFallback).toBe(true);
        expect(result.item?.key).toBe('avatar.common.115_tfc');
    });

    it('M-6: falls back when stored value is empty string', () => {
        const result = resolveEffectiveItem('', 'avatar', Role.Common);
        expect(result.usedFallback).toBe(true);
        expect(result.item?.key).toBe('avatar.common.115_tfc');
    });

    it('M-7: returns undefined when no equippable item exists for slot+role', () => {
        catalogCache._replaceForTesting([]);
        const result = resolveEffectiveItem(undefined, 'avatar', Role.Common);
        expect(result.item).toBeUndefined();
        expect(result.usedFallback).toBe(true);
    });

    it('M-8: legendary user keeps their legendary avatar', () => {
        const result = resolveEffectiveItem('avatar/legendary/70_tfc/avatar.webp', 'avatar', Role.Legendary);
        expect(result.usedFallback).toBe(false);
        expect(result.item?.key).toBe('avatar.legendary.001');
    });
});
