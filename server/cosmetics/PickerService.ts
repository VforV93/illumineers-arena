/**
 * PickerService.ts — Phase 4.5 (PR7)
 *
 * Server-composed view assembly for the FE cosmetics picker. Single read
 * endpoint per slot returns a flat, pre-sorted list (inventory rows plus
 * role-gated catalog items only) with per-item status, equipped flag, and
 * status-specific hints. Optional `getSlotViewAsync` options can pin
 * equipped-owned rows ahead of other owned rows when sorting.
 */

import type { Role } from '../utils/RoleUtils';
import type { Slot } from './CatalogTypes';
import { catalogCache } from './CatalogCache';
import { inventoryService } from './InventoryService';
import { shopService } from './ShopService';
import type { ICosmeticPickerEntry, ICosmeticPickerView, PickerStatus } from './PickerTypes';
import type { IShopRotation } from './ShopTypes';
import { getMongoDbServiceAsync } from '../services/MongoDBService';

/**
 * Minimal MongoDBService surface used by PickerService — defined here so
 * tests can inject a fake without depending on the full service.
 */
export interface IPickerMongoServiceLike {
    getActiveShopRotationAsync(now?: Date): Promise<IShopRotation | null>;
    countUserPurchasesForRotationAsync(
        userId: string,
        rotationId: string,
        rotationVersion: number
    ): Promise<Map<string, number>>;
    getWalletAsync(userId: string): Promise<{ tixBalance: number } | null>;
}

const STATUS_ORDER: Record<PickerStatus, number> = {
    owned: 0,
    lockedByShop: 1,
    lockedByRole: 2,
    lockedByAchievement: 3,
    lockedByReward: 4,
};

export interface IPickerGetSlotViewOptions {

    /**
     * When true, among `owned` entries, equipped items sort before non-equipped.
     * Default false — owned items order only by status band, then displayOrder, then createdAt.
     */
    sortEquippedOwnedFirst?: boolean;
}

class PickerServiceImpl {
    private mongoOverride: IPickerMongoServiceLike | null = null;

    /** Test-only — inject a fake MongoDBService implementation. */
    public _setMongoServiceForTesting(svc: IPickerMongoServiceLike | null): void {
        this.mongoOverride = svc;
    }

    private async getMongoServiceAsync(): Promise<IPickerMongoServiceLike | null> {
        if (this.mongoOverride) {
            return this.mongoOverride;
        }
        const svc = await getMongoDbServiceAsync();
        return svc as IPickerMongoServiceLike | null;
    }

    /**
     * Returns the server-composed picker view for a given slot. Only includes
     * catalog rows the client should list in preferences: items the user has in
     * inventory, plus every enabled item that declares non-empty `roleGrants`
     * (shown whether or not the user currently has that role). Each row is
     * classified by acquisition status. Sort order: status band (owned, then
     * shop, role, achievement, reward), then displayOrder (asc), then createdAt
     * (asc). When `options.sortEquippedOwnedFirst` is true, among `owned` rows
     * the equipped item sorts first; default is false (displayOrder only among
     * owned).
     */
    public async getSlotViewAsync(
        userId: string,
        role: Role,
        slot: Slot,
        options?: IPickerGetSlotViewOptions
    ): Promise<ICosmeticPickerView> {
        const sortEquippedOwnedFirst = options?.sortEquippedOwnedFirst === true;
        if (!catalogCache.isLoaded()) {
            await catalogCache.refreshAsync();
        }

        // 1. Inventory (with role-perk reconciliation).
        const inventory = await inventoryService.listAsync(userId, role);
        const ownedKeys = new Set(inventory.items.map((it) => it.itemKey));

        // 2. Catalog items for the slot: enabled, and (in inventory OR role-gated in catalog).
        const catalogItems = catalogCache
            .listBySlot(slot)
            .filter((i) => i.enabled)
            .filter((i) => {
                const grants = i.roleGrants;
                const isRoleGated = grants !== undefined && grants.length > 0;
                return ownedKeys.has(i.key) || isRoleGated;
            });

        // 3. Active shop rotation + wallet (used for affordability).
        const dbService = await this.getMongoServiceAsync();
        let rotation: IShopRotation | null = null;
        let walletBalance = 0;
        let userPurchaseCounts = new Map<string, number>();
        if (dbService) {
            rotation = await dbService.getActiveShopRotationAsync();
            const wallet = await dbService.getWalletAsync(userId);
            walletBalance = wallet?.tixBalance ?? 0;
            if (rotation) {
                userPurchaseCounts = await dbService.countUserPurchasesForRotationAsync(
                    userId,
                    rotation.rotationId,
                    rotation.version
                );
            }
        }

        // 4. Classify each catalog item.
        const entries: ICosmeticPickerEntry[] = catalogItems.map((item) => {
            const ownedRows = inventory.items.filter((it) => it.itemKey === item.key);
            const equipped = inventory.equipped[slot] === item.key;

            // Owned: equippable now -> owned; owned-but-locked -> lockedByRole (still display equipped flag).
            if (ownedRows.length > 0) {
                const hasEquippableRow = ownedRows.some((row) =>
                    inventoryService.canEquip(row, { id: userId, role })
                );
                if (hasEquippableRow) {
                    return { catalog: item, status: 'owned', equipped };
                }
                return {
                    catalog: item,
                    status: 'lockedByRole',
                    equipped,
                    requiredRole: item.roleGrants && item.roleGrants.length > 0 ? item.roleGrants[0] : undefined,
                };
            }

            // Not owned. Role gating?
            const roleGrants = item.roleGrants;
            const hasRoleGrants = roleGrants !== undefined && roleGrants.length > 0;
            if (hasRoleGrants && roleGrants !== undefined && !roleGrants.includes(role)) {
                return {
                    catalog: item,
                    status: 'lockedByRole',
                    equipped: false,
                    requiredRole: roleGrants[0],
                };
            }

            // Not owned + role-permitted (or no role gating). Active shop offer?
            if (rotation) {
                const offer = rotation.items.find((o) => o.itemKey === item.key);
                if (offer) {
                    const purchased = userPurchaseCounts.get(item.key) ?? 0;
                    return {
                        catalog: item,
                        status: 'lockedByShop',
                        equipped: false,
                        shopOffer: {
                            rotationId: rotation.rotationId,
                            rotationVersion: rotation.version,
                            priceTix: offer.priceTix,
                            affordability: shopService.categorizeAffordability(offer.priceTix, walletBalance),
                            perUserRemaining: Math.max(0, offer.perUserLimit - purchased),
                        },
                    };
                }
            }

            // Achievement tag (shape 'achievement:<id>') ?
            const achievementTag = item.tags.find((t) => t.startsWith('achievement:'));
            if (achievementTag !== undefined) {
                return {
                    catalog: item,
                    status: 'lockedByAchievement',
                    equipped: false,
                    achievementId: achievementTag.slice('achievement:'.length),
                };
            }

            // Otherwise: earnable through future weekly/season reward.
            return {
                catalog: item,
                status: 'lockedByReward',
                equipped: false,
                rewardSource: 'weeklyReward',
            };
        });

        // 5. Sort.
        entries.sort((a, b) => {
            if (sortEquippedOwnedFirst && a.status === 'owned' && b.status === 'owned') {
                if (a.equipped !== b.equipped) {
                    return a.equipped ? -1 : 1;
                }
            } else if (a.status !== 'owned' || b.status !== 'owned') {
                const aOrder = STATUS_ORDER[a.status];
                const bOrder = STATUS_ORDER[b.status];
                if (aOrder !== bOrder) {
                    return aOrder - bOrder;
                }
            }
            const aDisp = a.catalog.displayOrder ?? Number.MAX_SAFE_INTEGER;
            const bDisp = b.catalog.displayOrder ?? Number.MAX_SAFE_INTEGER;
            if (aDisp !== bDisp) {
                return aDisp - bDisp;
            }
            return a.catalog.createdAt.localeCompare(b.catalog.createdAt);
        });

        return { slot, items: entries };
    }
}

export const pickerService = new PickerServiceImpl();
