/**
 * Unit tests for resolveEffectiveItem (legacy prefs + catalog lookup).
 */

import { buildDefaultCatalog } from '../../../server/data/defaultCatalog';
import { catalogCache } from '../../../server/cosmetics/CatalogCache';
import type { ICatalogItem } from '../../../server/cosmetics/CatalogTypes';
import { resolveEffectiveItem } from '../../../server/cosmetics/migrationHelpers';
import { Role } from '../../../server/utils/RoleUtils';

describe('migrationHelpers.resolveEffectiveItem', () => {
    const NOW = '2026-05-07T00:00:00.000Z';

    beforeEach(() => {
        const items = buildDefaultCatalog(NOW) as unknown as ICatalogItem[];
        catalogCache._replaceForTesting(items);
    });

    afterEach(() => {
        catalogCache._replaceForTesting([]);
    });

    it('resolves PR2 common profile path to the mapped catalog item (no fallback)', () => {
        const { item, usedFallback } = resolveEffectiveItem('common/profile-3', 'avatar', Role.Common);
        expect(usedFallback).toBe(false);
        expect(item?.key).toBe('avatar.common.90_ink');
    });

    it('resolves legacy numeric cardback id 1 (no fallback)', () => {
        const { item, usedFallback } = resolveEffectiveItem(1, 'cardback', Role.Common);
        expect(usedFallback).toBe(false);
        expect(item?.key).toBe('cardback.default');
    });

    it('resolves opaque catalog key when equippable (no fallback)', () => {
        const { item, usedFallback } = resolveEffectiveItem('avatar.common.90_ink', 'avatar', Role.Common);
        expect(usedFallback).toBe(false);
        expect(item?.key).toBe('avatar.common.90_ink');
    });

    it('resolves current assets.storageKey when present in catalog (no fallback)', () => {
        const { item, usedFallback } = resolveEffectiveItem(
            'avatar/common/90_ink/avatar.webp',
            'avatar',
            Role.Common
        );
        expect(usedFallback).toBe(false);
        expect(item?.key).toBe('avatar.common.90_ink');
    });

    it('uses firstEquippable when value is unknown', () => {
        const { item, usedFallback } = resolveEffectiveItem('not-a-real-pref-value', 'avatar', Role.Common);
        expect(usedFallback).toBe(true);
        expect(item).toBeDefined();
        expect(item?.slot).toBe('avatar');
    });
});
