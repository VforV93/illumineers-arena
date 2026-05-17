import type Game from '../../game/core/Game';
import type { Player } from '../../game/core/Player';
import { UrsulaDecisionEngine } from './UrsulaDecisionEngine';
import { ursulaDrawCount } from './UrsulaDeckProvider';

/**
 * Scripted turn loop for Ursula in DeepTrouble mode. Each step is intentionally
 * isolated so the engine integration (pipeline steps, ability resolution, event windows)
 * can be filled in incrementally without rewriting the public surface.
 *
 * Public entrypoint is `executeTurn`. Implementation TODOs reference the rules from
 * https://mushureport.com/illumineers-quest-deep-trouble-how-to-play-full-contents/
 */
export class UrsulaTurnExecutor {
    private peakLore = 0;
    private readonly decisionEngine = new UrsulaDecisionEngine();

    public async executeTurn(game: Game, ursula: Player): Promise<void> {
        await this.readyAllCards(game, ursula);
        await this.resolveStartOfTurnEffects(game, ursula);
        await this.resolveRowLeftToRight(game, ursula);
        await this.drawCards(game, ursula);
        await this.revealAndPlayHand(game, ursula);
    }

    private async readyAllCards(_game: Game, _ursula: Player): Promise<void> {
        // TODO: ready all cards Ursula controls (characters, items). Reuse RegroupPhase-style logic.
    }

    private async resolveStartOfTurnEffects(_game: Game, _ursula: Player): Promise<void> {
        // TODO: trigger any "at start of your turn" abilities on Ursula's cards
        // (e.g. Ursula's Contract → +3 lore when banished at turn start).
    }

    private async resolveRowLeftToRight(game: Game, ursula: Player): Promise<void> {
        // TODO: iterate Ursula's play zone in deterministic order.
        //   - Items: trigger any "exert" abilities (e.g. Stolen Trident: +1 lore).
        //   - Characters: quest if able; otherwise Reckless-challenge a legal human target.
        //     For challenge target selection, use UrsulaDecisionEngine.pickChallengeTarget,
        //     respecting Bodyguard via forcedTargets.
        void game; void ursula;
    }

    private async drawCards(game: Game, ursula: Player): Promise<void> {
        this.peakLore = Math.max(this.peakLore, ursula.lore);
        const humans = game.getOpponents(ursula).filter((p: any) => !p.isUrsula);
        const draws = ursulaDrawCount(humans.length, ursula.lore, this.peakLore);
        // TODO: actually draw `draws` cards; if Ursula's deck is empty, she does NOT lose
        // (the rules only end the game when a human must draw from an empty deck).
        void draws;
    }

    private async revealAndPlayHand(_game: Game, _ursula: Player): Promise<void> {
        // TODO: reveal hand one-by-one. For each card:
        //   - If ink available >= cost → play for free (payInkCost: false), resolve abilities.
        //   - Else → send to inkwell facedown.
        // Ursula never pays ink; she only checks sufficiency.
    }
}
