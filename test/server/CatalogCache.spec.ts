/**
 * CatalogCache.spec.ts
 *
 * Unit tests for the CatalogCacheImpl singleton. Uses _replaceForTesting to
 * pre-populate the cache without a live MongoDB connection.
 */

import { catalogCache } from '../../server/cosmetics/CatalogCache';
import type { ICatalogItem } from '../../server/cosmetics/CatalogTypes';
import { Role } from '../../server/utils/RoleUtils';

describe('CatalogCache', () => {
    beforeEach(() => {
        catalogCache._replaceForTesting([]);
    });

    describe('empty cache', () => {
        it('getByKey returns undefined', () => {
            expect(catalogCache.getByKey('whatever')).toBeUndefined();
        });

        it('getByStorageKey returns undefined', () => {
            expect(catalogCache.getByStorageKey('whatever')).toBeUndefined();
        });

        it('getById returns undefined', () => {
            expect(catalogCache.getById('whatever')).toBeUndefined();
        });

        it('listBySlot returns empty array', () => {
            expect(catalogCache.listBySlot('avatar')).toEqual([]);
        });
    });

    describe('with seeded items', () => {
        const items: ICatalogItem[] = [
            {
                key: 'avatar.common.001',
                slot: 'avatar',
                rarity: 'common',
                tags: [],
                assets: { storageKey: 'avatar/common/profile-1.webp', label: 'A' },
                enabled: true,
                roleGrants: [Role.Common, Role.Legendary],
                displayOrder: 1,
                createdAt: '2026-01-01',
            },
            {
                key: 'avatar.legendary.001',
                slot: 'avatar',
                rarity: 'legendary',
                tags: [],
                assets: { storageKey: 'avatar/legendary/profile-1.webp', label: 'L' },
                enabled: true,
                roleGrants: [Role.Legendary],
                displayOrder: 13,
                createdAt: '2026-01-01',
            },
            {
                key: 'cardback.default',
                slot: 'cardback',
                rarity: 'common',
                tags: [],
                assets: { storageKey: 'cardbacks/card-back-1.webp', label: 'D' },
                enabled: true,
                roleGrants: [Role.Common, Role.Legendary],
                displayOrder: 1,
                createdAt: '2026-01-01',
            },
            {
                key: 'avatar.disabled',
                slot: 'avatar',
                rarity: 'common',
                tags: [],
                assets: { storageKey: 'avatar/disabled.webp', label: 'X' },
                enabled: false,
                roleGrants: [Role.Common],
                displayOrder: 99,
                createdAt: '2026-01-01',
            },
        ];

        beforeEach(() => {
            catalogCache._replaceForTesting(items);
        });

        it('getByKey resolves opaque key', () => {
            expect(catalogCache.getByKey('avatar.common.001')?.assets.storageKey).toBe('avatar/common/profile-1.webp');
        });

        it('getByStorageKey resolves legacy path', () => {
            expect(catalogCache.getByStorageKey('cardbacks/card-back-1.webp')?.key).toBe('cardback.default');
        });

        it('getById falls back to storage path when key not found', () => {
            expect(catalogCache.getById('avatar/common/profile-1.webp')?.key).toBe('avatar.common.001');
        });

        it('getById prefers key over storage path', () => {
            expect(catalogCache.getById('avatar.common.001')?.key).toBe('avatar.common.001');
        });

        it('listBySlot returns only that slot', () => {
            const avatars = catalogCache.listBySlot('avatar');
            expect(avatars.length).toBe(3);
            for (const a of avatars) {
                expect(a.slot).toBe('avatar');
            }
        });

        it('listBySlot returns empty array for unseeded slot', () => {
            expect(catalogCache.listBySlot('title')).toEqual([]);
        });

        it('isEquippableByRole returns true for matching enabled item', () => {
            const item = catalogCache.getByKey('avatar.common.001');
            if (!item) {
                fail('expected item to be defined');
                return;
            }
            expect(catalogCache.isEquippableByRole(item, Role.Common)).toBe(true);
        });

        it('isEquippableByRole returns false for disabled item', () => {
            const item = catalogCache.getByKey('avatar.disabled');
            if (!item) {
                fail('expected item to be defined');
                return;
            }
            expect(catalogCache.isEquippableByRole(item, Role.Common)).toBe(false);
        });

        it('isEquippableByRole returns false when role not in roleGrants', () => {
            const item = catalogCache.getByKey('avatar.legendary.001');
            if (!item) {
                fail('expected item to be defined');
                return;
            }
            expect(catalogCache.isEquippableByRole(item, Role.Common)).toBe(false);
        });

        it('firstEquippable returns lowest-displayOrder match for given role', () => {
            const result = catalogCache.firstEquippable('avatar', Role.Common);
            expect(result?.key).toBe('avatar.common.001');
        });

        it('firstEquippable returns undefined when no match', () => {
            const result = catalogCache.firstEquippable('title', Role.Common);
            expect(result).toBeUndefined();
        });

        it('firstEquippable for Legendary role finds first by displayOrder among eligible', () => {
            // Both common (order 1, allows Legendary) and legendary (order 13, Legendary-only) match;
            // pick the lower displayOrder.
            const result = catalogCache.firstEquippable('avatar', Role.Legendary);
            expect(result?.key).toBe('avatar.common.001');
        });
    });
});
