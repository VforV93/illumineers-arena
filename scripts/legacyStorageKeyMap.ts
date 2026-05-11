/**
 * legacyStorageKeyMap.ts — one-shot data file for migrateGameRecordSnapshots.
 *
 * Maps OLD assets.storageKey paths (stored in historical gameRecords or
 * userProfiles.preferences) to the catalog item's opaque key. The migration
 * script resolves the key against the current CATALOG_items collection to
 * find the up-to-date storageKey, then rewrites the historical record.
 *
 * Common avatars: PR2 used profile-1..12; catalog keys follow server/data/defaultCatalog.ts
 * AVATAR_META display order (not sequential .001, .002).
 *
 * Add entries for every catalog item whose storageKey has changed. Entries
 * for items whose path is unchanged are harmless but unnecessary.
 *
 * This file is one-shot data; it can be deleted after every game record has
 * been migrated.
 */

/** displayOrder 1–12 in AVATAR_META — maps PR2 profile index → opaque catalog key */
const COMMON_PROFILE_TO_KEY: Record<number, string> = {
    1: 'avatar.common.115_tfc',
    2: 'avatar.common.190_tfc',
    3: 'avatar.common.90_ink',
    4: 'avatar.common.3_urs',
    5: 'avatar.common.22_rof',
    6: 'avatar.common.93_ssk',
    7: 'avatar.common.107_urs',
    8: 'avatar.common.20_urs',
    9: 'avatar.common.77_ssk',
    10: 'avatar.common.26_rof',
    11: 'avatar.common.109_ssk',
    12: 'avatar.common.143_fab',
};

function buildCommonAvatarEntries(): Record<string, string> {
    const out: Record<string, string> = {};
    for (const [nStr, key] of Object.entries(COMMON_PROFILE_TO_KEY)) {
        const n = Number(nStr);
        out[`common/profile-${n}`] = key;
        out[`avatar/common/profile-${n}.webp`] = key;
    }
    return out;
}

function buildLegendaryAvatarEntries(): Record<string, string> {
    const out: Record<string, string> = {};
    for (let i = 1; i <= 28; i++) {
        const padded = String(i).padStart(3, '0');
        const opaque = `avatar.legendary.${padded}`;
        out[`avatar/legendary/profile-${i}.webp`] = opaque;
        out[`legendary/profile-${i}`] = opaque;
    }
    return out;
}

export const LEGACY_PATH_TO_KEY: Record<string, string> = {
    ...buildCommonAvatarEntries(),
    ...buildLegendaryAvatarEntries(),

    // Legacy numeric cardback id (pre storageKey paths)
    1: 'cardback.default',

    // --- Cardbacks (PR2 CDN paths) ---
    'cardbacks/card-back-1.webp': 'cardback.default',
    'cardbacks/card-back-2.webp': 'cardback.reverse',
    'cardbacks/card-back-3.webp': 'cardback.reign-of-the-jaffar',
    'cardbacks/card-back-4.webp': 'cardback.azurite-sea',
    'cardbacks/card-back-5.webp': 'cardback.ursula-returns',
    'cardbacks/card-back-6.webp': 'cardback.whispers-in-the-well',
    'cardbacks/card-back-7.webp': 'cardback.winterspell',
};
