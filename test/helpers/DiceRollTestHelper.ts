/**
 * Shared utilities for driving the RollDicePrompt state machine in tests.
 *
 * Used by:
 *  - GameFlowWrapper (via the compiled build)
 *  - MulliganTimerReset.spec.ts
 *  - ChooseFirstPlayer.spec.ts
 *
 * All functions operate on the raw Game object so they work in both
 * PlayerInteractionWrapper-based helpers and raw-game spec files.
 */

/** Returns true while any player is at the dice-roll prompt. */
export function isDiceRollActive(game: any): boolean {
    return game.getPlayers().some((p: any) => {
        const prompt = p.currentPrompt();
        return prompt && prompt.promptTitle === 'Roll for First Player';
    });
}

/**
 * Drives the RollDicePrompt state machine to completion.
 * Handles ties (re-rolls) automatically. After this returns,
 * game.firstPlayerChooser is set and the ChooseModal is active.
 */
export function skipDiceRoll(game: any): void {
    const MAX_ITERATIONS = 20;
    let iterations = 0;

    while (isDiceRollActive(game)) {
        if (++iterations > MAX_ITERATIONS) {
            throw new Error(`Dice roll did not resolve after ${MAX_ITERATIONS} attempts`);
        }

        // Step 1: have each player who hasn't rolled yet, roll.
        for (const player of game.getPlayers()) {
            const prompt = player.currentPrompt();
            if (!prompt || prompt.menuTitle !== 'Rolling...') {
                continue;
            }
            const rollButton = prompt.buttons && prompt.buttons.find((b: any) => b.arg === 'roll');
            if (rollButton && !rollButton.disabled) {
                game.menuButton(player.id, rollButton.arg, rollButton.uuid, rollButton.command || 'menuButton');
                game.continue();
            }
        }

        // Step 2: ack for players in tieLocked or resultsLocked.
        for (const player of game.getPlayers()) {
            if (!isDiceRollActive(game)) {
                break;
            }
            const prompt = player.currentPrompt();
            if (!prompt) {
                continue;
            }
            if (prompt.menuTitle === 'It\'s a tie!' || prompt.menuTitle === 'Dice rolled!') {
                game.menuButton(player.id, 'ack', prompt.promptUuid, 'menuButton');
                game.continue();
            }
        }
    }
}
