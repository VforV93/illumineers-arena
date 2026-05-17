import { DrawSystem } from '../../../gameSystems/DrawSystem';
import { AbilityRestriction, GameEndReason, PhaseName } from '../../Constants';
import { TriggerHandlingMode } from '../../event/EventWindow';
import type Game from '../../Game';
import { SimpleStep } from '../SimpleStep';
import { Phase } from './Phase';
import { GameMode } from '../../../../GameMode';
import { ursulaDrawCount } from '../../../../bot/ursula/UrsulaDeckProvider';


export class DrawPhase extends Phase {
    public constructor(game: Game) {
        super(game, PhaseName.Draw);
        this.initialise([
            new SimpleStep(game, () => this.drawOne(), 'drawOne'),
        ]);
    }

    private drawOne() {
        const player = this.game.actionPhaseActivePlayer;

        if (player.hasRestriction(AbilityRestriction.SkipDrawStep)) {
            this.game.addMessage('{0} skips their draw step', player);
            return;
        }

        if (player.drawDeck.length === 0) {
            // DeepTrouble: a HUMAN deck-out means Ursula wins (the entire human team loses).
            // If Ursula herself decks out, the rules don't end the game — she just doesn't draw.
            if (this.game.gameMode === GameMode.DeepTrouble) {
                if ((player as any).isUrsula) {
                    this.game.addMessage('{0} has no cards left to draw', player);
                    return;
                }
                const ursula = this.game.getPlayers().find((p: any) => p.isUrsula);
                this.game.addMessage('{0} cannot draw a card — Ursula wins!', player);
                this.game.endGame(ursula ?? player.opponent, GameEndReason.DeckOut);
                return;
            }
            this.game.addMessage('{0} cannot draw a card and loses the game', player);
            this.game.endGame(player.opponent, GameEndReason.DeckOut);
            return;
        }

        // DeepTrouble: Ursula draws N cards on her turn per the player-count progression table
        // (with sticky lore thresholds), not the standard 1-per-turn. Humans keep the 1-per-turn rule.
        let amount = 1;
        if (this.game.gameMode === GameMode.DeepTrouble && (player as any).isUrsula) {
            const humans = this.game.getOpponents(player).filter((p: any) => !p.isUrsula);
            const peakKey = '_ursulaPeakLore';
            (player as any)[peakKey] = Math.max((player as any)[peakKey] || 0, player.lore || 0);
            amount = ursulaDrawCount(humans.length, player.lore || 0, (player as any)[peakKey]);
        }

        new DrawSystem({ amount }).resolve(
            player,
            this.game.getFrameworkContext(),
            TriggerHandlingMode.ResolvesTriggers
        );
    }
}