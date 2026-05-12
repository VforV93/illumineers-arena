/**
 * ShopTypes.ts — Phase 4 (PR6)
 *
 * Types and Zod schemas for the Prize Wall. Rotations define time-windowed
 * inventories of catalog items at fixed prices. Purchases are recorded in
 * SHOP_purchases (append-only ledger, mirrors INV_grants / TIX_ledger) with
 * a unique dedupKey for atomic idempotent flow.
 */

import { z } from 'zod';

export type AffordabilityBucket = 'affordable' | 'almostThere' | 'premium';

export interface IShopRotationItem {
    itemKey: string;             // FK → CATALOG_items.key
    priceTix: number;
    perUserLimit: number;        // typically 1 for cosmetics
    totalLimit?: number;         // optional global cap
    soldCount: number;           // incremented per purchase
}

export interface IShopRotation {
    _id?: string;
    rotationId: string;          // e.g. 'weekly:2026-W18' or 'dev:default'
    /** Monotonic per rotationId; same calendar window can publish v2 by bumping version and deactivating v1. */
    version: number;

    /** Must be true for getActiveShopRotationAsync to return this document. */
    isActive: boolean;
    startsAt: string;            // ISO
    endsAt: string;              // ISO
    segments: {
        featured: string[];
        standard: string[];
        premium: string[];
    };
    items: IShopRotationItem[];
    createdAt: string;
    updatedAt: string;
}

export interface IShopPurchase {
    _id?: string;
    userId: string;
    rotationId: string;
    rotationVersion: number;
    itemKey: string;
    priceTix: number;

    /** Includes rotationVersion so a new version of the same rotationId can sell the same item again. */
    dedupKey: string;
    createdAt: string;
}

/**
 * Per-item view returned to clients. Includes runtime-derived affordability
 * (bucketized server-side; never trust client) and per-user remaining count.
 */
export interface IShopOffer {
    itemKey: string;
    priceTix: number;
    perUserLimit: number;
    perUserPurchased: number;
    perUserRemaining: number;
    soldCount: number;
    totalLimit?: number;
    affordability: AffordabilityBucket;
}

export interface IShopRotationView {
    rotationId: string;
    version: number;
    startsAt: string;
    endsAt: string;
    segments: {
        featured: string[];
        standard: string[];
        premium: string[];
    };
    items: IShopOffer[];
}

// --- Zod schemas ---

const shopRotationItemSchema = z.object({
    itemKey: z.string().min(1),
    priceTix: z.number().int()
        .nonnegative(),
    perUserLimit: z.number().int()
        .positive(),
    totalLimit: z.number().int()
        .positive()
        .optional(),
    soldCount: z.number().int()
        .nonnegative(),
});

export const shopRotationSchema = z.object({
    rotationId: z.string().min(1),
    version: z.number().int()
        .positive()
        .default(1),
    isActive: z.boolean()
        .default(true),
    startsAt: z.string(),
    endsAt: z.string(),
    segments: z.object({
        featured: z.array(z.string()),
        standard: z.array(z.string()),
        premium: z.array(z.string()),
    }),
    items: z.array(shopRotationItemSchema),
    createdAt: z.string(),
    updatedAt: z.string(),
});

export const purchaseRequestSchema = z.object({
    itemKey: z.string().min(1),
    expectedPriceTix: z.number().int()
        .nonnegative(),
    rotationVersion: z.number().int()
        .positive(),
});

export type IPurchaseRequest = z.infer<typeof purchaseRequestSchema>;
