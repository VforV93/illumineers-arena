import { timingSafeEqual } from 'crypto';
import { logger } from '../logger';
import { mapKofiTierToRole, Role, RoleSource } from '../utils/RoleUtils';
import type { IKofiData, IUserProfileDataEntity } from './MongoDBInterfaces';

/**
 * Runtime check for a Mongo duplicate-key error (E11000).
 *
 * The Node.js driver exposes the code as `err.code === 11000` but doesn't
 * export a dedicated error class, so we sniff the shape instead. Used by the
 * link handler to turn a race on the `kofiData.kofiEmail` unique index into a
 * structured 409 response instead of a generic 500.
 */
export function isMongoDuplicateKeyError(error: unknown): boolean {
    return (
        typeof error === 'object' &&
        error !== null &&
        (error as { code?: number }).code === 11000
    );
}

export type KofiWebhookVerificationResult =
  | { valid: true }
  | {
      valid: false;
      statusCode: 403 | 503;
      error: string;
      logLevel: 'warn' | 'error';
  };

/**
 * Validates the shared-secret check used by the public Ko-fi webhook route.
 *
 * This helper fails closed in two important cases:
 *   - If the server-side token is unset/blank, the route must reject every
 *     webhook instead of treating `undefined === undefined` as a match.
 *   - If the request omits or blanks the token, the route must reject it even
 *     when the server token is configured.
 *
 * The token comparison uses `crypto.timingSafeEqual` so that an attacker
 * probing this public, unauthenticated endpoint cannot learn the secret by
 * measuring response latency (timing side-channel). Both buffers are always
 * the same byte-length: the received buffer is sliced/padded to match the
 * expected buffer before the comparison, and the result is ANDed with a
 * length-equality flag so a length mismatch still fails.
 */
export function validateKofiWebhookVerificationToken(
    providedToken: unknown,
    configuredToken: string | undefined
): KofiWebhookVerificationResult {
    const expectedToken = typeof configuredToken === 'string'
        ? configuredToken.trim()
        : '';
    if (expectedToken.length === 0) {
        return {
            valid: false,
            statusCode: 503,
            error: 'Ko-fi webhook verification is not configured',
            logLevel: 'error',
        };
    }

    const receivedToken = typeof providedToken === 'string'
        ? providedToken.trim()
        : '';

    if (receivedToken.length === 0) {
        return {
            valid: false,
            statusCode: 403,
            error: 'Invalid verification token',
            logLevel: 'warn',
        };
    }

    // Use a constant-time comparison to prevent timing-based side-channel
    // attacks. `timingSafeEqual` requires equal-length buffers, so we allocate
    // a received buffer of exactly the expected length: shorter inputs are
    // zero-padded (guaranteed mismatch) and longer inputs are truncated (also
    // a mismatch, caught by the separate length check).
    const expectedBuf = Buffer.from(expectedToken, 'utf8');
    const receivedBuf = Buffer.alloc(expectedBuf.length);
    Buffer.from(receivedToken, 'utf8').copy(receivedBuf);

    const lengthsMatch = receivedToken.length === expectedToken.length;
    const tokensMatch = timingSafeEqual(expectedBuf, receivedBuf);

    if (!lengthsMatch || !tokensMatch) {
        return {
            valid: false,
            statusCode: 403,
            error: 'Invalid verification token',
            logLevel: 'warn',
        };
    }

    return { valid: true };
}

/**
 * Shape of a parsed Ko-fi webhook payload.
 *
 * This is intentionally narrow — only the fields the handler reads are typed.
 * Ko-fi's payload has additional fields (message_id, is_public, etc.) that
 * we ignore.
 */
export interface KofiWebhookPayload {
    type?: string;
    is_subscription_payment?: boolean;
    is_first_subscription_payment?: boolean;
    email?: string;
    tier_name?: string | null;
    kofi_transaction_id?: string;

    /** ISO-ish timestamp when Ko-fi processed the payment. Used for audit. */
    timestamp?: string;
    [extra: string]: unknown;
}

/**
 * Resolve the payment time to use for audit fields like `lastPaymentAt`.
 *
 * Prefers Ko-fi's own `data.timestamp` so the stored value reflects when the
 * payment actually happened, not when our server happened to process the
 * webhook (which can be minutes or hours later on a retry). Falls back to the
 * injected clock if Ko-fi didn't send a timestamp or sent an unparseable value.
 */
function resolvePaymentTimestamp(data: KofiWebhookPayload, clock: KofiClock): string {
    if (typeof data.timestamp === 'string' && data.timestamp.length > 0) {
        const parsed = Date.parse(data.timestamp);
        if (!Number.isNaN(parsed)) {
            return new Date(parsed).toISOString();
        }
    }
    return clock().toISOString();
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
 * The narrow subset of `MongoDBService` that the Ko-fi webhook + link
 * handlers need.
 *
 * Keeping this interface small lets unit tests inject a lightweight fake
 * without pulling in real Mongo or the full service.
 */
export interface IKofiWebhookDbService {
    findUserByKofiEmailAsync(email: string): Promise<IUserProfileDataEntity | null>;
    getUserProfileAsync(userId: string): Promise<IUserProfileDataEntity | undefined>;
    checkKofiEmailAvailabilityAsync(email: string, excludeUserId?: string): Promise<boolean>;
    updateUserProfileAsync(
        userId: string,
        updates: Partial<IUserProfileDataEntity>
    ): Promise<unknown>;
    saveUnmatchedKofiWebhookAsync(data: Record<string, unknown>): Promise<void>;
    popUnmatchedKofiWebhooksAsync(email: string): Promise<Record<string, unknown>[]>;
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

function buildKofiRoleUpdates(
    user: IUserProfileDataEntity,
    role: Role,
    updatedAt: string,
    logContext: { source: 'webhook' | 'pending_link_apply'; tierName?: string | null }
): Partial<IUserProfileDataEntity> {
    if (user.roleProtected) {
        logger.info('Ko-fi role update skipped for protected user', {
            userId: user.id,
            currentRole: user.role,
            currentRoleSource: user.roleSource,
            attemptedRole: role,
            tierName: logContext.tierName,
            source: logContext.source,
        });
        return {};
    }

    return {
        role,
        roleSource: RoleSource.Kofi,
        roleUpdatedAt: updatedAt,
    };
}

/**
 * Processes a parsed Ko-fi webhook payload and mutates the caller's MongoDB
 * state via the injected db service.
 *
 * Contract (enforced by the unit tests in `test/server/kofi/KofiWebhookService.spec.ts`):
 *
 *   - Only `type === 'Subscription'` events affect role / tier / kofiData.
 *       · payment  (is_subscription_payment === true)  → set role to tier role, activate
 *       · cancellation (is_subscription_payment === false) → leave role alone, set expiresAt
 *   - Donations, Shop Orders, and any other type are acknowledged and logged
 *     only. They never touch role or kofiData, so a small donation can never
 *     wipe out an active subscription.
 *   - If `user.roleProtected === true`, subscription payments still refresh
 *     `kofiData` but MUST NOT overwrite the pinned role / roleSource.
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
        // grace period counted from the user's last payment. The login path
        // (UserFactory.checkKofiExpiryAsync) downgrades to Common after expiry.
        //
        // If the user has no prior `lastPaymentAt`, set `expiresAt` to now
        // rather than `now + 30 days`. A user with no recorded payment has
        // never been charged and should not receive a free grace period.
        const user = await dbService.findUserByKofiEmailAsync(kofiEmail);
        if (user) {
            const expiresAt = user.kofiData?.lastPaymentAt
                ? new Date(new Date(user.kofiData.lastPaymentAt).getTime() + THIRTY_DAYS_MS).toISOString()
                : clock().toISOString();
            const updatedKofi: IKofiData = {
                kofiEmail,
                tierName: user.kofiData?.tierName,
                lastPaymentAt: user.kofiData?.lastPaymentAt,
                kofiTransactionId: user.kofiData?.kofiTransactionId,
                isActive: false,
                expiresAt,
            };
            await dbService.updateUserProfileAsync(user.id, { kofiData: updatedKofi });
            logger.info('Ko-fi subscription cancelled, grace period set', {
                userId: user.id,
                expiresAt,
                hadPriorPayment: !!user.kofiData?.lastPaymentAt,
            });
        }
        status = 'cancellation_processed';
    } else if (data.type === 'Subscription' && data.is_subscription_payment === true) {
        // ── Subscription payment (first or renewal) ──
        const role = mapKofiTierToRole(data.tier_name);
        const user = await dbService.findUserByKofiEmailAsync(kofiEmail);
        const paymentAt = resolvePaymentTimestamp(data, clock);

        if (user) {
            const roleUpdates = buildKofiRoleUpdates(user, role, clock().toISOString(), {
                source: 'webhook',
                tierName: data.tier_name,
            });
            await dbService.updateUserProfileAsync(user.id, {
                ...roleUpdates,
                kofiData: {
                    kofiEmail,
                    tierName: data.tier_name || undefined,
                    isActive: true,
                    lastPaymentAt: paymentAt,
                    kofiTransactionId: kofiTransactionId ?? undefined,
                },
            });
            logger.info('Ko-fi webhook: user role updated', {
                userId: user.id,
                role,
                tier: data.tier_name,
                paymentAt,
            });
            status = 'ok';
        } else {
            await dbService.saveUnmatchedKofiWebhookAsync(
                {
                    ...(data as unknown as Record<string, unknown>),
                    email: kofiEmail,
                }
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

// ─────────────────────────────────────────────────────────────────────────────
//  Link handler
// ─────────────────────────────────────────────────────────────────────────────

export type LinkKofiEmailOutcome =
  | {
      statusCode: 200;
      body: {
          success: true;
          linked: true;
          pendingApplied: boolean;
          role?: Role;
      };
  }
  | {
      statusCode: 400;
      body: { success: false; message: string };
  }
  | {
      statusCode: 409;
      body: { success: false; message: string };
  };

/**
 * Links a Ko-fi email to a user, resetting any stale tier state if the email
 * is different from the currently linked one, and applies any pending
 * subscription webhooks that were received before the link was set up.
 *
 * Contract (enforced by the unit tests in `test/server/kofi/KofiWebhookService.spec.ts`):
 *
 *   - A blank/missing `kofiEmail` returns 400 without mutating state.
 *   - If the email is already linked to a different user, returns 409. Both the
 *     preflight `checkKofiEmailAvailabilityAsync` check AND a late
 *     duplicate-key error from the unique index on `kofiData.kofiEmail` are
 *     caught — the latter handles the TOCTOU race where another linker lands
 *     between the check and the update (BE-8).
 *   - Re-linking to a DIFFERENT email resets tier state: `kofiData` is reduced
 *     to `{ kofiEmail: new, isActive: false }` and, if the user's role was
 *     Kofi-sourced, role is downgraded to Common with `roleSource = Default`.
 *     This prevents a user from carrying Legendary/Enchanted benefits across
 *     an email change with no active subscription on the new email (BE-6).
 *   - Re-linking to the SAME email is idempotent: no reset, but still pops
 *     and applies any pending webhooks.
 *   - After linking, any pending SUBSCRIPTION payments for the new email are
 *     popped from the unmatched queue, the most recent one is applied, and
 *     every popped transaction id is recorded via
 *     `markKofiWebhookProcessedAsync` so a late Ko-fi retry can't re-apply it.
 *     Pending donations are discarded (they are dropped, not kept).
 *   - If the user has `roleProtected === true`, applying pending subscription
 *     payments refreshes `kofiData` but does not overwrite the pinned role.
 */
export async function handleLinkKofiEmail(
    kofiEmailInput: unknown,
    userId: string,
    dbService: IKofiWebhookDbService,
    clock: KofiClock = () => new Date()
): Promise<LinkKofiEmailOutcome> {
    if (typeof kofiEmailInput !== 'string' || kofiEmailInput.trim().length === 0) {
        return { statusCode: 400, body: { success: false, message: 'kofiEmail is required' } };
    }

    const normalizedEmail = kofiEmailInput.toLowerCase().trim();

    // Preflight availability check. Still useful as a fast-path even though
    // the unique-index E11000 catch below is the real guard (BE-8).
    const emailAvailable = await dbService.checkKofiEmailAvailabilityAsync(normalizedEmail, userId);
    if (!emailAvailable) {
        return {
            statusCode: 409,
            body: {
                success: false,
                message: 'This Ko-fi email is already linked to another account.',
            },
        };
    }

    const currentProfile = await dbService.getUserProfileAsync(userId);
    const currentKofiData = currentProfile?.kofiData;
    const isReLink =
        currentKofiData?.kofiEmail !== undefined &&
        currentKofiData.kofiEmail !== normalizedEmail;

    // ── BE-6: reset on re-link ──
    // When the linked email changes, drop the old tier state so the user
    // can't keep Legendary/Enchanted benefits tied to an email they no longer
    // own. If the current role was Kofi-sourced, downgrade to Common here
    // — the pending webhook apply below can still upgrade them back if there's
    // a matching paid subscription on the new email.
    const linkUpdates: Partial<IUserProfileDataEntity> = {};
    if (isReLink) {
        linkUpdates.kofiData = { kofiEmail: normalizedEmail, isActive: false };
        if (currentProfile?.roleSource === RoleSource.Kofi) {
            linkUpdates.role = Role.Common;
            linkUpdates.roleSource = RoleSource.Default;
            linkUpdates.roleUpdatedAt = clock().toISOString();
        }
    } else {
        // First-time link or re-link to the same email: preserve existing tier
        // data, just ensure the email is set.
        linkUpdates.kofiData = {
            ...(currentKofiData ?? { isActive: false }),
            kofiEmail: normalizedEmail,
        };
    }

    try {
        await dbService.updateUserProfileAsync(userId, linkUpdates);
    } catch (err) {
        // BE-8: duplicate-key race on the kofiData.kofiEmail unique index.
        // Another user linked the same email between our preflight check
        // and this update. Surface as 409 instead of leaking a 500.
        if (isMongoDuplicateKeyError(err)) {
            logger.warn('Ko-fi link: duplicate key on kofiData.kofiEmail during update', {
                userId,
                kofiEmail: normalizedEmail,
            });
            return {
                statusCode: 409,
                body: {
                    success: false,
                    message: 'This Ko-fi email is already linked to another account.',
                },
            };
        }
        throw err;
    }

    // ── Apply any pending subscription payments received before the link ──
    const pending = await dbService.popUnmatchedKofiWebhooksAsync(normalizedEmail);
    const pendingSubscriptionPayments = pending.filter(
        (w) => w.type === 'Subscription' && w.is_subscription_payment === true
    );

    if (pendingSubscriptionPayments.length === 0) {
        logger.info('Linked Ko-fi email', { userId, kofiEmail: normalizedEmail });
        return {
            statusCode: 200,
            body: { success: true, linked: true, pendingApplied: false },
        };
    }

    // Apply the most recent subscription payment as the current tier state.
    const latest = pendingSubscriptionPayments[pendingSubscriptionPayments.length - 1];
    const role = mapKofiTierToRole(latest.tier_name as string | null | undefined);
    const latestTxId =
        typeof latest.kofi_transaction_id === 'string' ? latest.kofi_transaction_id : undefined;
    // Use the Ko-fi-provided timestamp of the original payment if present;
    // falling back to now preserves behavior when older queued webhooks
    // don't carry a timestamp.
    const latestPaymentAt = resolvePaymentTimestamp(latest as KofiWebhookPayload, clock);
    const refreshedProfile = await dbService.getUserProfileAsync(userId);
    const roleUpdates = refreshedProfile
        ? buildKofiRoleUpdates(refreshedProfile, role, clock().toISOString(), {
            source: 'pending_link_apply',
            tierName: latest.tier_name as string | null | undefined,
        })
        : {
            role,
            roleSource: RoleSource.Kofi,
            roleUpdatedAt: clock().toISOString(),
        };

    await dbService.updateUserProfileAsync(userId, {
        ...roleUpdates,
        kofiData: {
            kofiEmail: normalizedEmail,
            tierName: (latest.tier_name as string) || undefined,
            isActive: true,
            lastPaymentAt: latestPaymentAt,
            kofiTransactionId: latestTxId,
        },
    });

    // Mark every popped webhook as processed so a late Ko-fi retry arriving
    // after the unmatched record was consumed can't re-apply it.
    for (const w of pending) {
        const txId = w.kofi_transaction_id;
        if (typeof txId === 'string' && txId.length > 0) {
            await dbService.markKofiWebhookProcessedAsync(txId, {
                type: w.type as string | undefined,
                email: normalizedEmail,
                tierName: (w.tier_name as string | null | undefined) ?? null,
            });
        }
    }

    logger.info('Linked Ko-fi email and applied pending purchase', { userId, role });
    return {
        statusCode: 200,
        body: { success: true, linked: true, pendingApplied: true, role },
    };
}
