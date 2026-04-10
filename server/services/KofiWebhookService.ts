import { logger } from '../logger';
import { mapKofiTierToRole, RoleSource } from '../utils/RoleUtils';
import type { IKofiData, IUserProfileDataEntity } from './MongoDBInterfaces';

/**
 * Shape of a parsed Ko-fi webhook payload.
 *
 * This is intentionally narrow — only the fields the handler reads are typed.
 * Ko-fi's payload has additional fields (timestamp, message_id, is_public, etc.)
 * that we ignore.
 */
export interface KofiWebhookPayload {
    type?: string;
    is_subscription_payment?: boolean;
    is_first_subscription_payment?: boolean;
    email?: string;
    tier_name?: string | null;
    kofi_transaction_id?: string;
    [extra: string]: unknown;
}

export type KofiWebhookResponseStatus =
  | 'no_email'
  | 'duplicate_ignored'
  | 'cancellation_processed'
  | 'ok'
  | 'stored_for_linking'
  | 'acknowledged_non_subscription';

export interface KofiWebhookResult {
    status: KofiWebhookResponseStatus;
}

/**
 * The narrow subset of `MongoDBService` that the Ko-fi webhook handler needs.
 *
 * Keeping this interface small lets unit tests inject a lightweight fake
 * without pulling in real Mongo or the full service.
 */
export interface IKofiWebhookDbService {
    findUserByKofiEmailAsync(email: string): Promise<IUserProfileDataEntity | null>;
    updateUserProfileAsync(
        userId: string,
        updates: Partial<IUserProfileDataEntity>
    ): Promise<unknown>;
    saveUnmatchedKofiWebhookAsync(data: Record<string, unknown>): Promise<void>;
    isKofiWebhookProcessedAsync(kofiTransactionId: string): Promise<boolean>;
    markKofiWebhookProcessedAsync(
        kofiTransactionId: string,
        metadata: { type?: string; email?: string; tierName?: string | null }
    ): Promise<boolean>;
}

/**
 * Clock hook so tests can pin "now" to a deterministic value.
 */
export type KofiClock = () => Date;

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Processes a parsed Ko-fi webhook payload and mutates the caller's MongoDB
 * state via the injected db service.
 *
 * Contract (enforced by the unit tests in `test/server/KofiWebhookService.spec.ts`):
 *
 *   - Only `type === 'Subscription'` events affect role / tier / kofiData.
 *       · payment  (is_subscription_payment === true)  → set role to tier role, activate
 *       · cancellation (is_subscription_payment === false) → leave role alone, set expiresAt
 *   - Donations, Shop Orders, and any other type are acknowledged and logged
 *     only. They never touch role or kofiData, so a small donation can never
 *     wipe out an active subscription.
 *   - Duplicate `kofi_transaction_id` deliveries are deduped via
 *     `isKofiWebhookProcessedAsync`. First-write-wins.
 *   - After a successful effect, the transaction id is recorded via
 *     `markKofiWebhookProcessedAsync`. Marking is skipped only when the payload
 *     is missing a transaction id (Ko-fi always sends one in practice).
 */
export async function handleKofiWebhook(
    data: KofiWebhookPayload,
    dbService: IKofiWebhookDbService,
    clock: KofiClock = () => new Date()
): Promise<KofiWebhookResult> {
    const kofiEmail: string | undefined = data.email?.toLowerCase();
    const kofiTransactionId: string | undefined = data.kofi_transaction_id;

    if (!kofiEmail) {
        logger.warn('Ko-fi webhook: no email in payload', { kofiTransactionId });
        return { status: 'no_email' };
    }

    // Idempotency guard — short-circuit if this kofi_transaction_id was already
    // processed by a previous delivery. Ko-fi retries on 5xx and sometimes on
    // network timeouts, so a single retry would otherwise re-apply the effect.
    if (kofiTransactionId && (await dbService.isKofiWebhookProcessedAsync(kofiTransactionId))) {
        logger.info('Ko-fi webhook: duplicate transaction ignored', { kofiTransactionId });
        return { status: 'duplicate_ignored' };
    }

    let status: KofiWebhookResponseStatus;

    if (data.type === 'Subscription' && data.is_subscription_payment === false) {
        // ── Subscription cancellation ──
        // Leave role as-is but mark kofiData inactive and schedule a 30-day
        // grace period from the user's last payment. The login path
        // (UserFactory.checkKofiExpiryAsync) downgrades to Common after expiry.
        const user = await dbService.findUserByKofiEmailAsync(kofiEmail);
        if (user) {
            const lastPayment = user.kofiData?.lastPaymentAt || clock().toISOString();
            const expiresAt = new Date(new Date(lastPayment).getTime() + THIRTY_DAYS_MS).toISOString();
            const updatedKofi: IKofiData = {
                ...user.kofiData,
                kofiEmail,
                isActive: false,
                expiresAt,
            };
            await dbService.updateUserProfileAsync(user.id, { kofiData: updatedKofi });
            logger.info('Ko-fi subscription cancelled, grace period set', {
                userId: user.id,
                expiresAt,
            });
        }
        status = 'cancellation_processed';
    } else if (data.type === 'Subscription' && data.is_subscription_payment === true) {
        // ── Subscription payment (first or renewal) ──
        const role = mapKofiTierToRole(data.tier_name);
        const user = await dbService.findUserByKofiEmailAsync(kofiEmail);

        if (user) {
            await dbService.updateUserProfileAsync(user.id, {
                role,
                roleSource: RoleSource.Kofi,
                roleUpdatedAt: clock().toISOString(),
                kofiData: {
                    kofiEmail,
                    tierName: data.tier_name || undefined,
                    isActive: true,
                    lastPaymentAt: clock().toISOString(),
                    kofiTransactionId: kofiTransactionId ?? undefined,
                },
            });
            logger.info('Ko-fi webhook: user role updated', {
                userId: user.id,
                role,
                tier: data.tier_name,
            });
            status = 'ok';
        } else {
            await dbService.saveUnmatchedKofiWebhookAsync(
                data as unknown as Record<string, unknown>
            );
            logger.info('Ko-fi webhook: no user found, stored for later linking', { kofiEmail });
            status = 'stored_for_linking';
        }
    } else {
        // ── Donation / Shop Order / anything else ──
        // Acknowledged and logged only. NEVER touches role or kofiData.
        // This is the single most important guarantee of this handler — a
        // donation on top of an active Legendary/Enchanted subscription
        // must not downgrade the user.
        logger.info('Ko-fi webhook: non-subscription event acknowledged (no role change)', {
            type: data.type,
            kofiEmail,
            kofiTransactionId,
        });
        status = 'acknowledged_non_subscription';
    }

    // Record this transaction as processed after the effect succeeded.
    // `markKofiWebhookProcessedAsync` swallows E11000 from concurrent retries.
    if (kofiTransactionId) {
        await dbService.markKofiWebhookProcessedAsync(kofiTransactionId, {
            type: data.type,
            email: kofiEmail,
            tierName: data.tier_name ?? null,
        });
    }

    return { status };
}
