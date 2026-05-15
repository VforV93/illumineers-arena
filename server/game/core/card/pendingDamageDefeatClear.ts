import type { IInPlayCardState } from './baseClasses/InPlayCard';

type PendingDefeatStateSlice = Pick<IInPlayCardState, 'pendingDefeat' | 'disableOngoingEffectsForDefeat'>;

/**
 * Clears damage-only pending defeat when damage is below current willpower (healing, or willpower increased before the
 * framework defeat subwindow — see FrameworkDefeatCardSystem / EventWindow "then" ordering).
 *
 * Characters and locations both call this from their property mixins; keep updates here only.
 */
export function clearPendingDamageDefeatIfHealedOutOfDangerZone(
    state: PendingDefeatStateSlice,
    damage: number,
    willpower: number
): void {
    if (state.pendingDefeat && !state.disableOngoingEffectsForDefeat && damage < willpower) {
        state.pendingDefeat = false;
    }
}

/** Call from {@link removeDamage} after `super.removeDamage` returns. */
export function clearPendingDamageDefeatAfterHealIfDamageRemoved(
    state: PendingDefeatStateSlice,
    damage: number,
    willpower: number,
    removed: number
): void {
    if (removed > 0) {
        clearPendingDamageDefeatIfHealedOutOfDangerZone(state, damage, willpower);
    }
}
