/**
 * defaultCatalog.spec.ts
 *
 * Unit tests for the pure builder/translator functions in
 * server/data/defaultCatalog.ts. No MongoDB required.
 */

import { buildDefaultCatalog } from '../../../server/data/defaultCatalog';
import { CATALOG_RARITY_PRICE_TIX, getCatalogRarityPriceTix } from '../../../server/cosmetics/catalogRarityPricing';
import { CatalogItemRarity } from '../../../server/cosmetics/CatalogTypes';
import { Role } from '../../../server/utils/RoleUtils';

const COMMON_ROLES: Role[] = [
    Role.Common,
    Role.Legendary,
    Role.Enchanted,
    Role.Iconic,
    Role.SuperMod,
    Role.Bot,
];

const PREMIUM_ROLES: Role[] = [
    Role.Legendary,
    Role.Enchanted,
    Role.Iconic,
    Role.SuperMod,
    Role.Bot,
];

// ---------------------------------------------------------------------------
// buildDefaultCatalog
// ---------------------------------------------------------------------------

describe('buildDefaultCatalog', () => {
    const NOW = '2026-05-07T00:00:00.000Z';
    let items: ReturnType<typeof buildDefaultCatalog>;

    beforeEach(() => {
        items = buildDefaultCatalog(NOW);
    });

    it('returns exactly 64 items (40 avatars + 9 cardbacks + 5 backgrounds + 8 dice + title + banner)', () => {
        expect(items.length).toBe(64);
    });

    it('every key is unique', () => {
        const keys = items.map((i) => i.key);
        const unique = new Set(keys);
        expect(unique.size).toBe(items.length);
    });

    it('no key contains a forward slash', () => {
        const withSlash = items.filter((i) => i.key.includes('/'));
        expect(withSlash.length).toBe(0);
    });

    it('no key contains a backslash', () => {
        const withBackslash = items.filter((i) => i.key.includes('\\'));
        expect(withBackslash.length).toBe(0);
    });

    it('no key ends with .webp (keys must be opaque)', () => {
        const withWebp = items.filter((i) => i.key.endsWith('.webp'));
        expect(withWebp.length).toBe(0);
    });

    it('every item has enabled: true', () => {
        const disabled = items.filter((i) => !i.enabled);
        expect(disabled.length).toBe(0);
    });

    it('every common avatar has roleGrants that includes Role.Common', () => {
        const commonAvatars = items.filter((i) => i.slot === 'avatar' && i.rarity === CatalogItemRarity.Common);
        expect(commonAvatars.length).toBe(12);
        for (const av of commonAvatars) {
            expect(av.roleGrants).toContain(Role.Common);
        }
    });

    it('every legendary avatar has roleGrants matching PREMIUM_ROLES (no Role.Common)', () => {
        const legendaryAvatars = items.filter((i) => i.slot === 'avatar' && i.rarity === CatalogItemRarity.Legendary);
        expect(legendaryAvatars.length).toBe(28);
        for (const av of legendaryAvatars) {
            expect(av.roleGrants).not.toContain(Role.Common);
            expect(av.roleGrants).toContain(Role.Legendary);
        }
    });

    it('default cardback (cardback.default) has roleGrants including Role.Common', () => {
        const defaultCb = items.find((i) => i.key === 'cardback.default');
        if (!defaultCb) {
            fail('expected cardback.default to be defined');
            return;
        }
        expect(defaultCb.roleGrants).toContain(Role.Common);
    });

    it('premium cardbacks do not have roleGrants including Role.Common', () => {
        const premiumCardbacks = items.filter(
            (i) => i.slot === 'cardback' && i.rarity === CatalogItemRarity.Legendary
        );
        expect(premiumCardbacks.length).toBe(7);
        for (const cb of premiumCardbacks) {
            expect(cb.roleGrants).not.toContain(Role.Common);
        }
    });

    it('non-image cosmetic slots (title, banner, dice) do not have assets.storageKey', () => {
        const placeholders = items.filter((i) =>
            i.slot === 'title' || i.slot === 'banner' || i.slot === 'dice'
        );
        expect(placeholders.length).toBe(10);
        for (const ph of placeholders) {
            expect(ph.assets.storageKey).toBeUndefined();
        }
    });

    it('all avatar and cardback items have assets.storageKey defined', () => {
        const imageItems = items.filter((i) => i.slot === 'avatar' || i.slot === 'cardback');
        for (const item of imageItems) {
            expect(item.assets.storageKey).toBeDefined();
            expect(typeof item.assets.storageKey).toBe('string');
        }
    });

    it('uses the provided now timestamp for createdAt', () => {
        const withWrongDate = items.filter((i) => i.createdAt !== NOW);
        expect(withWrongDate.length).toBe(0);
    });

    it('avatar keys are opaque stable slugs, not storage paths', () => {
        const commonAv1 = items.find((i) => i.key === 'avatar.common.115_tfc');
        if (!commonAv1) {
            fail('expected avatar.common.115_tfc to be defined');
            return;
        }
        expect(commonAv1.assets.storageKey).toBe('avatar/common/115_tfc/avatar.webp');

        const legendaryAv1 = items.find((i) => i.key === 'avatar.legendary.70_tfc');
        if (!legendaryAv1) {
            fail('expected avatar.legendary.70_tfc to be defined');
            return;
        }
        expect(legendaryAv1.assets.storageKey).toBe('avatar/legendary/70_tfc/avatar.webp');
    });

    it('cardback keys are human-readable slugs, not CDN paths', () => {
        const slugKeys = [
            'cardback.default',
            'cardback.reverse',
            'cardback.reign-of-the-jaffar',
            'cardback.azurite-sea',
            'cardback.ursula-returns',
            'cardback.whispers-in-the-well',
            'cardback.winterspell',
            'cardback.wilds-unknown',
            'cardback.flowers',
        ];
        const cardbacks = items.filter((i) => i.slot === 'cardback');
        expect(cardbacks.length).toBe(9);
        for (const key of slugKeys) {
            expect(items.some((i) => i.key === key)).toBe(true);
        }
    });

    it('maps catalog rarities to default Tix prices (Iconic has no shop price)', () => {
        expect(getCatalogRarityPriceTix(CatalogItemRarity.Iconic)).toBeUndefined();
        expect(getCatalogRarityPriceTix(CatalogItemRarity.Common)).toBe(30);
        expect(getCatalogRarityPriceTix(CatalogItemRarity.Legendary)).toBe(300);
        expect(CATALOG_RARITY_PRICE_TIX[CatalogItemRarity.Enchanted]).toBe(800);
    });
});

