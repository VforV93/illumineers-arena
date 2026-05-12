/**
 * legacyStorageKeyMap.ts — one-shot data for cosmetics migrations.
 *
 * Maps OLD assets.storageKey paths (stored in historical gameRecords or
 * userProfiles.preferences) to the catalog item's opaque key. Scripts resolve
 * the key against CATALOG_items for the current storageKey where needed.
 *
 * Used by:
 * - server/cosmetics/migrationHelpers.ts (user prefs → inventory migration)
 * - scripts/migrateGameRecordSnapshots.ts (snapshot rewrite)
 *
 * Common avatars: PR2 used profile-1..12; catalog keys follow server/data/defaultCatalog.ts
 * AVATAR_META display order (not sequential .001, .002).
 *
 * Add entries for every catalog item whose storageKey has changed. Entries
 * for items whose path is unchanged are harmless but unnecessary.
 *
 * This file is one-shot data; it can be deleted after every legacy record has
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

const LEGENDARY_PROFILE_TO_KEY: Record<number, string> = {
    1: 'avatar.legendary.70_tfc',
    2: 'avatar.legendary.147_tfc',
    3: 'avatar.legendary.125_rof',
    4: 'avatar.legendary.42_ink',
    5: 'avatar.legendary.173_whi',
    6: 'avatar.legendary.59_urs',
    7: 'avatar.legendary.150_ssk',
    8: 'avatar.legendary.142_azs',
    9: 'avatar.legendary.42_tfc',
    10: 'avatar.legendary.113_tfc',
    11: 'avatar.legendary.55_whi',
    12: 'avatar.legendary.155_whi',
    13: 'avatar.legendary.49_ssk',
    14: 'avatar.legendary.73_ari',
    15: 'avatar.legendary.31_ari',
    16: 'avatar.legendary.21_tfc',
    17: 'avatar.legendary.48_wsp',
    18: 'avatar.legendary.59_tfc',
    19: 'avatar.legendary.84_azs',
    20: 'avatar.legendary.111_fab',
    21: 'avatar.legendary.14_ari',
    22: 'avatar.legendary.137_jaf',
    23: 'avatar.legendary.142_tfc',
    24: 'avatar.legendary.190_ink',
    25: 'avatar.legendary.50_wsp',
    26: 'avatar.legendary.192_wsp',
    27: 'avatar.legendary.22_wsp',
    28: 'avatar.legendary.93_wsp',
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
    for (const [nStr, key] of Object.entries(LEGENDARY_PROFILE_TO_KEY)) {
        const n = Number(nStr);
        out[`legendary/profile-${n}`] = key;
        out[`avatar/legendary/profile-${n}.webp`] = key;
    }
    return out;
}

export const LEGACY_PATH_TO_KEY: Record<string, string> = {
    ...buildCommonAvatarEntries(),
    ...buildLegendaryAvatarEntries(),

    // Bot avatars
    'bot/scar.webp': 'avatar.legendary.125_rof',
    'bot/ursula.webp': 'avatar.legendary.59_tfc',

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
