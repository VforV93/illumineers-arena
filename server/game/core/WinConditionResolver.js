const { GameMode } = require('../../GameMode.js');
const { GameEndReason } = require('./Constants.js');

/**
 * Mode-aware win-condition evaluation. The standard 1v1 path is preserved bit-for-bit;
 * DeepTrouble (co-op vs Ursula) adds shared win/loss rules.
 *
 * Returns one of:
 *   { kind: 'none' }
 *   { kind: 'win',  winners: Player[], reason: GameEndReason }
 *   { kind: 'tie',  reason: GameEndReason }
 */
function resolveWinCondition(game) {
    if (game.gameMode === GameMode.DeepTrouble) {
        return resolveDeepTrouble(game);
    }
    return resolveStandard(game);
}

function resolveStandard(game) {
    const winners = game.getPlayers().filter((p) => p.lore >= p.loreToWin);
    if (winners.length === 1) {
        return { kind: 'win', winners, reason: GameEndReason.GameRules };
    }
    if (winners.length >= 2) {
        return { kind: 'tie', reason: GameEndReason.GameRules };
    }
    return { kind: 'none' };
}

function resolveDeepTrouble(game) {
    const players = game.getPlayers();
    const ursula = players.find((p) => p.isUrsula);
    const humans = players.filter((p) => !p.isUrsula);

    if (ursula && ursula.lore >= ursula.loreToWin) {
        return { kind: 'win', winners: [ursula], reason: GameEndReason.GameRules };
    }

    if (humans.length > 0 && humans.every((p) => p.lore >= p.loreToWin)) {
        return { kind: 'win', winners: humans, reason: GameEndReason.GameRules };
    }

    return { kind: 'none' };
}

module.exports = { resolveWinCondition };
