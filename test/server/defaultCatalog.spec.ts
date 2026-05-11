/**
 * defaultCatalog.spec.ts
 *
 * Unit tests for the pure builder/translator functions in
 * server/data/defaultCatalog.ts. No MongoDB required.
 */

import { buildDefaultCatalog, toLegacyAssetEntries } from '../../server/data/defaultCatalog';
import { Role } from '../../server/utils/RoleUtils';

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

    it('returns exactly 50 items (12 common avatars + 28 legendary avatars + 7 cardbacks + 3 placeholders)', () => {
        expect(items.length).toBe(50);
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
        const commonAvatars = items.filter((i) => i.slot === 'avatar' && i.rarity === 'common');
        expect(commonAvatars.length).toBe(12);
        for (const av of commonAvatars) {
            expect(av.roleGrants).toContain(Role.Common);
        }
    });

    it('every legendary avatar has roleGrants matching PREMIUM_ROLES (no Role.Common)', () => {
        const legendaryAvatars = items.filter((i) => i.slot === 'avatar' && i.rarity === 'legendary');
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
            (i) => i.slot === 'cardback' && i.key !== 'cardback.default'
        );
        expect(premiumCardbacks.length).toBe(6);
        for (const cb of premiumCardbacks) {
            expect(cb.roleGrants).not.toContain(Role.Common);
        }
    });

    it('placeholder items (title, banner, dice) do not have assets.storageKey', () => {
        const placeholders = items.filter((i) =>
            i.slot === 'title' || i.slot === 'banner' || i.slot === 'dice'
        );
        expect(placeholders.length).toBe(3);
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

    it('avatar keys follow the opaque numbering pattern (no CDN path embedded)', () => {
        const commonAv1 = items.find((i) => i.key === 'avatar.common.001');
        if (!commonAv1) {
            fail('expected avatar.common.001 to be defined');
            return;
        }
        expect(commonAv1.assets.storageKey).toBe('avatar/common/profile-1.webp');

        const legendaryAv1 = items.find((i) => i.key === 'avatar.legendary.001');
        if (!legendaryAv1) {
            fail('expected avatar.legendary.001 to be defined');
            return;
        }
        expect(legendaryAv1.assets.storageKey).toBe('avatar/legendary/profile-1.webp');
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
        ];
        const cardbacks = items.filter((i) => i.slot === 'cardback');
        expect(cardbacks.length).toBe(7);
        for (const key of slugKeys) {
            expect(items.some((i) => i.key === key)).toBe(true);
        }
    });
});

// ---------------------------------------------------------------------------
// toLegacyAssetEntries
// ---------------------------------------------------------------------------

describe('toLegacyAssetEntries', () => {
    const NOW = '2026-05-07T00:00:00.000Z';
    let items: ReturnType<typeof buildDefaultCatalog>;
    let legacyEntries: ReturnType<typeof toLegacyAssetEntries>;

    beforeEach(() => {
        items = buildDefaultCatalog(NOW);
        legacyEntries = toLegacyAssetEntries(items);
    });

    it('filters to only avatar and cardback slots — produces exactly 47 entries (40 + 7)', () => {
        expect(legacyEntries.length).toBe(47);
    });

    it('every legacy entry id equals the new assets.storageKey', () => {
        for (const entry of legacyEntries) {
            const seed = items.find((i) => i.assets.storageKey === entry.id);
            if (!seed) {
                fail(`expected a seed with storageKey '${entry.id}' to exist`);
                return;
            }
            expect(entry.id).toBe(seed.assets.storageKey);
        }
    });

    it('legacy type is profile for avatar slot items', () => {
        const avatarSeeds = items.filter((i) => i.slot === 'avatar');
        const profileEntries = legacyEntries.filter((e) => e.type === 'profile');
        expect(profileEntries.length).toBe(avatarSeeds.length);
    });

    it('legacy type is cardback for cardback slot items', () => {
        const cardbackSeeds = items.filter((i) => i.slot === 'cardback');
        const cardbackEntries = legacyEntries.filter((e) => e.type === 'cardback');
        expect(cardbackEntries.length).toBe(cardbackSeeds.length);
    });

    it('skips placeholder items (title, banner, dice) — they have no storageKey', () => {
        const placeholderKeys = ['title.welcome', 'banner.starter', 'dice.classic'];
        for (const key of placeholderKeys) {
            const seed = items.find((i) => i.key === key);
            if (!seed) {
                fail(`expected placeholder item '${key}' to be defined`);
                return;
            }
            // None of the legacy entries should reference these seeds
            const matched = legacyEntries.find((e) => e.id === seed.assets.storageKey);
            expect(matched).toBeUndefined();
        }
    });

    it('every legacy entry has redeemable: false and enabled: true', () => {
        for (const entry of legacyEntries) {
            expect(entry.redeemable).toBe(false);
            expect(entry.enabled).toBe(true);
        }
    });

    it('legacy allowedRoles matches roleGrants from the source seed', () => {
        const commonAvatar = legacyEntries.find((e) => e.id === 'avatar/common/profile-1.webp');
        if (!commonAvatar) {
            fail('expected legacy entry for avatar/common/profile-1.webp to exist');
            return;
        }
        expect(commonAvatar.allowedRoles).toContain(Role.Common);

        const legendaryCardback = legacyEntries.find((e) => e.id === 'cardbacks/card-back-2.webp');
        if (!legendaryCardback) {
            fail('expected legacy entry for cardbacks/card-back-2.webp to exist');
            return;
        }
        expect(legendaryCardback.allowedRoles).not.toContain(Role.Common);
    });
});
