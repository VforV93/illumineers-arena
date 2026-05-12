/**
 * PickerTypes.ts — Phase 4.5 (PR7)
 *
 * Server-composed view of every catalog item for a given slot, classified
 * by acquisition status against the user's inventory + role + active shop
 * rotation. The FE picker UI consumes this as a flat list and renders one
 * grid with status-driven CTAs (Equip / Unlock with Legendary / Buy / Earn).
 */

import type { Role } from '../utils/RoleUtils';
import type { ICatalogItem } from './CatalogTypes';
import type { Slot } from './CatalogTypes';
import type { AffordabilityBucket } from './ShopTypes';

export type PickerStatus =
  | 'owned'
  | 'lockedByRole'
  | 'lockedByShop'
  | 'lockedByAchievement'
  | 'lockedByReward';

export interface ICosmeticPickerEntry {
    catalog: ICatalogItem;
    status: PickerStatus;

    /** True iff inventory.equipped[slot] === catalog.key (still set even if status='lockedByRole'). */
    equipped: boolean;

    /** Set when status='lockedByRole': the lowest role in catalog.roleGrants (or undefined if absent). */
    requiredRole?: Role;

    /** Set when status='lockedByShop'. */
    shopOffer?: {
        rotationId: string;
        rotationVersion: number;
        priceTix: number;
        affordability: AffordabilityBucket;
        perUserRemaining: number;
    };

    /** Set when status='lockedByAchievement': the achievement key parsed from a tag of shape 'achievement:<id>'. */
    achievementId?: string;

    /** Set when status='lockedByReward': hint at how it can be earned. Default 'weeklyReward'. */
    rewardSource?: 'weeklyReward' | 'seasonReward';
}

export interface ICosmeticPickerView {
    slot: Slot;
    items: ICosmeticPickerEntry[];
}
