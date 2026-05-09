/**
 * InventoryTypes.ts — Phase 2 (PR4a)
 *
 * Per-user ownership records (append-only) and equipped state. Granted via
 * weekly/season rewards, shop purchases, achievements, and admin grants.
 * Idempotency lives in INV_grants (sibling append-only ledger with unique
 * dedupKey, mirroring TIX_ledger).
 *
 * Role-perk items are synthesised dynamically at read time in
 * InventoryService.listAsync and are NEVER written to INV_grants or
 * INV_userInventories. They appear only in in-memory IInventoryItem rows
 * returned by that method.
 */

import { z } from 'zod';
import type { Role } from '../utils/RoleUtils';
import type { Slot } from './CatalogTypes';

/**
 * Sources that are persisted to INV_grants + INV_userInventories.items[].
 * 'rolePerk' is intentionally absent — role-perk items are virtual-only.
 */
export type PersistedGrantSource =
  | 'default'
  | 'weeklyReward'
  | 'seasonReward'
  | 'shopPurchase'
  | 'achievement'
  | 'adminGrant';

/**
 * Full source union including the virtual 'rolePerk' tag. Used only in
 * in-memory IInventoryItem rows returned by listAsync — never persisted.
 */
export type GrantSource = PersistedGrantSource | 'rolePerk';

/**
 * Free-form context recorded at grant time. Each source uses a different
 * subset; nothing here is mandatory at the type level. Purely informational
 * — equippability decisions never read these fields directly (canEquip
 * for rolePerk resolves against the live catalog instead).
 */
export interface IInventoryItemContext {
    seasonId?: string;
    weekId?: string;
    rankingKey?: string;
    role?: Role;
    shopRotationId?: string;

    /** Set for shopPurchase grants — which rotation document version was used. */
    shopRotationVersion?: number;
    achievementId?: string;
    adminGrantId?: string;
}

export interface IInventoryItem {
    itemKey: string;
    source: GrantSource;
    grantedAt: string;
    context: IInventoryItemContext;
    dedupKey: string;
    qty?: number;
}

export interface IUserInventory {
    _id?: string;
    userId: string;
    items: IInventoryItem[];
    equipped: Partial<Record<Slot, string>>;
    updatedAt: string;
}

/** Append-only grant ledger (INV_grants). Mirror of TIX_ledger pattern. */
export interface IInventoryGrant {
    _id?: string;
    userId: string;
    itemKey: string;

    /** Persisted source only — 'rolePerk' is intentionally excluded. */
    source: PersistedGrantSource;
    context: IInventoryItemContext;
    dedupKey: string;
    createdAt: string;
}

// --- Zod schemas (HTTP validation in PR4b) ---

/**
 * Only persisted sources are valid in the Zod schema. 'rolePerk' is
 * intentionally absent — it is a virtual-only source synthesised at read time.
 */
const grantSourceEnum = z.enum([
    'default',
    'weeklyReward',
    'seasonReward',
    'shopPurchase',
    'achievement',
    'adminGrant',
]);

const inventoryItemContextSchema = z.object({
    seasonId: z.string().optional(),
    weekId: z.string().optional(),
    rankingKey: z.string().optional(),
    role: z.string().optional(),
    shopRotationId: z.string().optional(),
    shopRotationVersion: z.number().int()
        .positive()
        .optional(),
    achievementId: z.string().optional(),
    adminGrantId: z.string().optional(),
});

export const inventoryGrantSchema = z.object({
    userId: z.string().min(1),
    itemKey: z.string().min(1),
    source: grantSourceEnum,
    context: inventoryItemContextSchema,
    dedupKey: z.string().min(1),
    createdAt: z.string(),
});

export const equipRequestSchema = z.object({
    slot: z.enum(['avatar', 'cardback', 'title', 'banner', 'background', 'dice']),
    itemKey: z.string().min(1),
});

export type IInventoryGrantInput = z.infer<typeof inventoryGrantSchema>;
export type IEquipRequest = z.infer<typeof equipRequestSchema>;
