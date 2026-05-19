// Round-trip integration test for Phase B PR 4: @stateValue adoption on Player.decklist.
// Verifies the type widening to IDeckListForLoading | null and getState/setState round-trip.

describe('Player.decklist round-trip (Phase B PR 4)', function () {
    integration(function (contextRef) {
        async function setupRealPlayer() {
            const { deckBuilder } = contextRef.internalClasses;
            const { player1Object: player1, startGameAsync } = contextRef.context;

            const [deck1] = deckBuilder.customDeck(1, {}, 'setup');
            const [deck2] = deckBuilder.customDeck(2, {}, 'setup');
            contextRef.context.player1.selectDeck(deck1);
            contextRef.context.player2.selectDeck(deck2);

            await startGameAsync();

            return player1;
        }

        it('decklist is populated after game setup and accessible via accessor', async function () {
            const player = await setupRealPlayer();

            expect(player.decklist).toBeTruthy();
            expect(player.decklist).not.toBeNull();
            const state = player.getState() as any;
            expect(state.decklist).toBeTruthy();
        });

        it('round-trips through getState/setState', async function () {
            const player = await setupRealPlayer();

            const captured = player.getState();
            const decklistBefore = player.decklist;
            expect(decklistBefore).not.toBeNull();

            // Mutate the live accessor away from captured value.
            player.decklist = null;
            expect(player.decklist).toBeNull();

            // Restore.
            player.setState(captured);

            // Content must round-trip (structuredClone semantics — equality is structural).
            expect(player.decklist).not.toBeNull();
            expect(player.decklist).toEqual(decklistBefore as any);
        });

        it('@stateValue isolates state from caller-held references after assignment', async function () {
            const player = await setupRealPlayer();

            // Build a plain object decklist replacement (avoid relying on the deck-builder's
            // internal class shape which may not be structuredClone-safe).
            const plain: any = { allCards: [{ id: 'sentinel-card' }], tokens: [] };
            player.decklist = plain;

            // Mutate the source AFTER assignment. structuredClone in @stateValue means this
            // should NOT propagate into player.state.
            plain.allCards.push({ id: 'mutated-after-set' });

            const stateAfter = player.getState() as any;
            expect(stateAfter.decklist.allCards.length).toBe(1);
            expect(stateAfter.decklist.allCards[0].id).toBe('sentinel-card');
        });
    });
});
