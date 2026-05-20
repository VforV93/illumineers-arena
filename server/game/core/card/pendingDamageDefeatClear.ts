import type { IInPlayCardState, InPlayCard } from './baseClasses/InPlayCard';

/** Backing fields for {@link InPlayCard#pendingDefeat} / {@link InPlayCard#disableOngoingEffectsForDefeat} (protected on the class). */
type PendingDefeatStateWritable = Pick<IInPlayCardState, 'pendingDefeatFlag' | 'disableOngoingEffectsForDefeatFlag'>;

/**
 * Clears damage-only pending defeat when damage is below current willpower (healing, or willpower increased before the
 * framework defeat subwindow — see FrameworkDefeatCardSystem / EventWindow "then" ordering).
 *
 * Characters and locations both call this from their property mixins; keep updates here only.
 */
export function clearPendingDamageDefeatIfHealedOutOfDangerZone(
    card: InPlayCard,
    damage: number,
    willpower: number
): void {
    const state = card as unknown as PendingDefeatStateWritable;
    if (
        state.pendingDefeatFlag === true &&
        state.disableOngoingEffectsForDefeatFlag !== true &&
        damage < willpower
    ) {
        state.pendingDefeatFlag = false;
    }
}

/** Call from {@link removeDamage} after `super.removeDamage` returns. */
export function clearPendingDamageDefeatAfterHealIfDamageRemoved(
    card: InPlayCard,
    damage: number,
    willpower: number,
    removed: number
): void {
    if (removed > 0) {
        clearPendingDamageDefeatIfHealedOutOfDangerZone(card, damage, willpower);
    }
}
