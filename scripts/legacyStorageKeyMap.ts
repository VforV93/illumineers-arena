/**
 * legacyStorageKeyMap.ts — one-shot data file for migrateGameRecordSnapshots.
 *
 * Maps OLD assets.storageKey paths (stored in historical gameRecords or
 * userProfiles.preferences) to the catalog item's opaque key. The migration
 * script resolves the key against the current CATALOG_items collection to
 * find the up-to-date storageKey, then rewrites the historical record.
 *
 * Add entries for every catalog item whose storageKey has changed. Entries
 * for items whose path is unchanged are harmless but unnecessary.
 *
 * This file is one-shot data; it can be deleted after every game record has
 * been migrated.
 */

export const LEGACY_PATH_TO_KEY: Record<string, string> = {
    // --- Common avatars (PR2 paths) ---
    'avatar/common/profile-1.webp': 'avatar.common.001',
    'avatar/common/profile-2.webp': 'avatar.common.002',
    'avatar/common/profile-3.webp': 'avatar.common.003',
    'avatar/common/profile-4.webp': 'avatar.common.004',
    'avatar/common/profile-5.webp': 'avatar.common.005',
    'avatar/common/profile-6.webp': 'avatar.common.006',
    'avatar/common/profile-7.webp': 'avatar.common.007',
    'avatar/common/profile-8.webp': 'avatar.common.008',
    'avatar/common/profile-9.webp': 'avatar.common.009',
    'avatar/common/profile-10.webp': 'avatar.common.010',
    'avatar/common/profile-11.webp': 'avatar.common.011',
    'avatar/common/profile-12.webp': 'avatar.common.012',

    // --- Legendary avatars (PR2 paths) ---
    'avatar/legendary/profile-1.webp': 'avatar.legendary.001',
    'avatar/legendary/profile-2.webp': 'avatar.legendary.002',
    'avatar/legendary/profile-3.webp': 'avatar.legendary.003',
    'avatar/legendary/profile-4.webp': 'avatar.legendary.004',
    'avatar/legendary/profile-5.webp': 'avatar.legendary.005',
    'avatar/legendary/profile-6.webp': 'avatar.legendary.006',
    'avatar/legendary/profile-7.webp': 'avatar.legendary.007',
    'avatar/legendary/profile-8.webp': 'avatar.legendary.008',
    'avatar/legendary/profile-9.webp': 'avatar.legendary.009',
    'avatar/legendary/profile-10.webp': 'avatar.legendary.010',
    'avatar/legendary/profile-11.webp': 'avatar.legendary.011',
    'avatar/legendary/profile-12.webp': 'avatar.legendary.012',
    'avatar/legendary/profile-13.webp': 'avatar.legendary.013',
    'avatar/legendary/profile-14.webp': 'avatar.legendary.014',
    'avatar/legendary/profile-15.webp': 'avatar.legendary.015',
    'avatar/legendary/profile-16.webp': 'avatar.legendary.016',
    'avatar/legendary/profile-17.webp': 'avatar.legendary.017',
    'avatar/legendary/profile-18.webp': 'avatar.legendary.018',
    'avatar/legendary/profile-19.webp': 'avatar.legendary.019',
    'avatar/legendary/profile-20.webp': 'avatar.legendary.020',
    'avatar/legendary/profile-21.webp': 'avatar.legendary.021',
    'avatar/legendary/profile-22.webp': 'avatar.legendary.022',
    'avatar/legendary/profile-23.webp': 'avatar.legendary.023',
    'avatar/legendary/profile-24.webp': 'avatar.legendary.024',
    'avatar/legendary/profile-25.webp': 'avatar.legendary.025',
    'avatar/legendary/profile-26.webp': 'avatar.legendary.026',
    'avatar/legendary/profile-27.webp': 'avatar.legendary.027',
    'avatar/legendary/profile-28.webp': 'avatar.legendary.028',

    // --- Cardbacks (PR2 paths) ---
    'cardbacks/card-back-1.webp': 'cardback.default',
    'cardbacks/card-back-2.webp': 'cardback.reverse',
    'cardbacks/card-back-3.webp': 'cardback.reign-of-the-jaffar',
    'cardbacks/card-back-4.webp': 'cardback.azurite-sea',
    'cardbacks/card-back-5.webp': 'cardback.ursula-returns',
    'cardbacks/card-back-6.webp': 'cardback.whispers-in-the-well',
    'cardbacks/card-back-7.webp': 'cardback.winterspell',
};
