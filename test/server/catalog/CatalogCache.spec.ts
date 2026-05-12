/**
 * CatalogCache.spec.ts
 *
 * Unit tests for the CatalogCacheImpl singleton. Uses _replaceForTesting to
 * pre-populate the cache without a live MongoDB connection.
 */

import { catalogCache } from '../../../server/cosmetics/CatalogCache';
import type { ICatalogItem } from '../../../server/cosmetics/CatalogTypes';
import { CatalogItemRarity } from '../../../server/cosmetics/CatalogTypes';
import { Role } from '../../../server/utils/RoleUtils';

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

        it('listBySlot returns empty array', () => {
            expect(catalogCache.listBySlot('avatar')).toEqual([]);
        });

        it('getItemCount is zero', () => {
            expect(catalogCache.getItemCount()).toBe(0);
        });
    });

    describe('with seeded items', () => {
        const items: ICatalogItem[] = [
            {
                key: 'avatar.common.115_tfc',
                slot: 'avatar',
                rarity: CatalogItemRarity.Common,
                tags: [],
                assets: { storageKey: 'avatar/common/115_tfc/avatar.webp', label: 'A' },
                enabled: true,
                roleGrants: [Role.Common, Role.Legendary],
                displayOrder: 1,
                createdAt: '2026-01-01',
            },
            {
                key: 'avatar.legendary.001',
                slot: 'avatar',
                rarity: CatalogItemRarity.Legendary,
                tags: [],
                assets: { storageKey: 'avatar/legendary/70_tfc/avatar.webp', label: 'L' },
                enabled: true,
                roleGrants: [Role.Legendary],
                displayOrder: 13,
                createdAt: '2026-01-01',
            },
            {
                key: 'cardback.default',
                slot: 'cardback',
                rarity: CatalogItemRarity.Common,
                tags: [],
                assets: { storageKey: 'cardback/default/lorcana.webp', label: 'D' },
                enabled: true,
                roleGrants: [Role.Common, Role.Legendary],
                displayOrder: 1,
                createdAt: '2026-01-01',
            },
            {
                key: 'avatar.disabled',
                slot: 'avatar',
                rarity: CatalogItemRarity.Common,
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
            expect(catalogCache.getByKey('avatar.common.115_tfc')?.assets.storageKey).toBe('avatar/common/115_tfc/avatar.webp');
        });

        it('getByStorageKey resolves legacy path', () => {
            expect(catalogCache.getByStorageKey('cardback/default/lorcana.webp')?.key).toBe('cardback.default');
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

        it('getItemCount returns unique keys in snapshot (every slot represented)', () => {
            expect(catalogCache.getItemCount()).toBe(4);
            const titleItem: ICatalogItem = {
                key: 'title.test',
                slot: 'title',
                rarity: CatalogItemRarity.Common,
                tags: [],
                assets: { label: 'T' },
                enabled: true,
                roleGrants: [Role.Common],
                displayOrder: 1,
                createdAt: '2026-01-01',
            };
            catalogCache._replaceForTesting([...items, titleItem]);
            expect(catalogCache.getItemCount()).toBe(5);
        });

        it('isEquippableByRole returns true for matching enabled item', () => {
            const item = catalogCache.getByKey('avatar.common.115_tfc');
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
            expect(result?.key).toBe('avatar.common.115_tfc');
        });

        it('firstEquippable returns undefined when no match', () => {
            const result = catalogCache.firstEquippable('title', Role.Common);
            expect(result).toBeUndefined();
        });

        it('firstEquippable for Legendary role finds first by displayOrder among eligible', () => {
            // Both common (order 1, allows Legendary) and legendary (order 13, Legendary-only) match;
            // pick the lower displayOrder.
            const result = catalogCache.firstEquippable('avatar', Role.Legendary);
            expect(result?.key).toBe('avatar.common.115_tfc');
        });
    });

    describe('slot ordering (matches refreshAsync)', () => {
        it('listBySlot breaks ties on displayOrder using createdAt (lexicographic)', () => {
            const sameOrder: ICatalogItem[] = [
                {
                    key: 'avatar.later',
                    slot: 'avatar',
                    rarity: CatalogItemRarity.Common,
                    tags: [],
                    assets: { storageKey: 'a/later.webp', label: 'B' },
                    enabled: true,
                    roleGrants: [Role.Common],
                    displayOrder: 1,
                    createdAt: '2026-02-01',
                },
                {
                    key: 'avatar.earlier',
                    slot: 'avatar',
                    rarity: CatalogItemRarity.Common,
                    tags: [],
                    assets: { storageKey: 'a/earlier.webp', label: 'A' },
                    enabled: true,
                    roleGrants: [Role.Common],
                    displayOrder: 1,
                    createdAt: '2026-01-01',
                },
            ];
            catalogCache._replaceForTesting(sameOrder);
            const keys = catalogCache.listBySlot('avatar').map((i) => i.key);
            expect(keys).toEqual(['avatar.earlier', 'avatar.later']);
            expect(catalogCache.firstEquippable('avatar', Role.Common)?.key).toBe('avatar.earlier');
        });
    });
});
