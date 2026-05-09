/**
 * InventoryTypes.ts — Phase 2 (PR4a)
 *
 * Per-user ownership records (append-only) and equipped state. Granted via
 * read-time role-perk reconciliation, weekly/season rewards, shop purchases,
 * achievements, and admin grants. Idempotency lives in INV_grants (sibling
 * append-only ledger with unique dedupKey, mirroring TIX_ledger).
 */

import { z } from 'zod';
import type { Role } from '../utils/RoleUtils';
import type { Slot } from './CatalogTypes';

export type GrantSource =
  | 'default'
  | 'weeklyReward'
  | 'seasonReward'
  | 'rolePerk'
  | 'shopPurchase'
  | 'achievement'
  | 'adminGrant';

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
    source: GrantSource;
    context: IInventoryItemContext;
    dedupKey: string;
    createdAt: string;
}

// --- Zod schemas (HTTP validation in PR4b) ---

const grantSourceEnum = z.enum([
    'default',
    'weeklyReward',
    'seasonReward',
    'rolePerk',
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
