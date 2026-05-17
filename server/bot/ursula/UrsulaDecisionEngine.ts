import type Game from '../../game/core/Game';
import type { Player } from '../../game/core/Player';
import type { Card } from '../../game/core/card/Card';

/**
 * Minimal, deterministic decision engine for Ursula. Used when her scripted abilities
 * present a choice: pick a target, pick a challenger, etc.
 *
 * Rules of thumb (kept simple; refine after playtesting):
 *  - Target the human with the lowest lore (most behind = least likely to win soon).
 *  - For challenges, pick the legal target with the lowest current strength.
 *  - Honor Bodyguard: if any defender has Bodyguard, that defender (or any of them) must be chosen.
 */
export class UrsulaDecisionEngine {
    public pickHumanTarget(game: Game, ursula: Player): Player | null {
        const humans = game.getOpponents(ursula).filter((p: any) => !p.isUrsula);
        if (humans.length === 0) {
            return null;
        }
        return humans.slice().sort((a, b) => a.lore - b.lore)[0];
    }

    public pickChallengeTarget(legalTargets: Card[]): Card | null {
        if (legalTargets.length === 0) {
            return null;
        }
        const bodyguards = legalTargets.filter((c: any) => c.hasBodyguard?.());
        const pool = bodyguards.length > 0 ? bodyguards : legalTargets;
        return pool.slice().sort((a: any, b: any) => (a.currentStrength ?? 0) - (b.currentStrength ?? 0))[0];
    }
}
