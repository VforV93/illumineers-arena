// Round-trip integration test for Phase B PR 2: @statePrimitive adoption on
// Player.passedActionPhase. Also verifies the boolean | null type widening of
// IPlayerState.passedActionPhase works as expected through getState/setState.

describe('Player.passedActionPhase round-trip (Phase B PR 2)', function () {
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

        it('accepts boolean writes through the accessor', async function () {
            const player = await setupRealPlayer();

            player.passedActionPhase = true;
            expect(player.passedActionPhase).toBe(true);
            expect(player.getState()['passedActionPhase']).toBe(true);

            player.passedActionPhase = false;
            expect(player.passedActionPhase).toBe(false);
            expect(player.getState()['passedActionPhase']).toBe(false);
        });

        it('accepts null writes after the type widening', async function () {
            const player = await setupRealPlayer();

            player.passedActionPhase = null;
            expect(player.passedActionPhase).toBeNull();
            expect(player.getState()['passedActionPhase']).toBeNull();
        });

        it('round-trips through getState/setState across all three states', async function () {
            const player = await setupRealPlayer();

            // true
            player.passedActionPhase = true;
            const trueState = player.getState();

            // false
            player.passedActionPhase = false;
            const falseState = player.getState();

            // null
            player.passedActionPhase = null;
            const nullState = player.getState();

            // Restore each and confirm the field round-trips.
            player.setState(trueState);
            expect(player.passedActionPhase).toBe(true);

            player.setState(falseState);
            expect(player.passedActionPhase).toBe(false);

            player.setState(nullState);
            expect(player.passedActionPhase).toBeNull();
        });
    });
});
