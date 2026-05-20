// Round-trip integration test for the @statePrimitive decorator migration on Player.
// Uses a real Player instance (obtained via the integration helper) to verify that
// the Phase B PR 1 migration of `lore` and `numInkableCards` to @statePrimitive is
// correctly wired end-to-end: accessor writes flow into player.state, and
// getState/setState correctly round-trip both fields.

describe('Player state round-trip (Phase B PR 1)', function () {
    integration(function (contextRef) {
        async function setupRealPlayer() {
            const { deckBuilder } = contextRef.internalClasses;
            const { player1Object: player1, startGameAsync } = contextRef.context;

            // Start with empty decks — we only need a real Player, not specific cards.
            const [deck1] = deckBuilder.customDeck(1, {}, 'setup');
            const [deck2] = deckBuilder.customDeck(2, {}, 'setup');
            contextRef.context.player1.selectDeck(deck1);
            contextRef.context.player2.selectDeck(deck2);

            await startGameAsync();

            return player1;
        }

        it('lore: direct assignment writes through to player.state', async function () {
            const player = await setupRealPlayer();

            player.lore = 7;

            expect(player.lore).toBe(7);
            expect(player.getState()['lore']).toBe(7);
        });

        it('numInkableCards: direct assignment writes through to player.state', async function () {
            const player = await setupRealPlayer();

            player.numInkableCards = 4;

            expect(player.numInkableCards).toBe(4);
            expect(player.getState()['numInkableCards']).toBe(4);
        });

        it('getState/setState round-trips lore and numInkableCards', async function () {
            const player = await setupRealPlayer();

            player.lore = 12;
            player.numInkableCards = 5;

            const captured = player.getState();

            // Mutate both fields away from the captured values.
            player.lore = 0;
            player.numInkableCards = 1;

            // Restore via setState and verify both fields reflect the snapshot.
            player.setState(captured);

            expect(player.lore).toBe(12);
            expect(player.getState()['lore']).toBe(12);
            expect(player.numInkableCards).toBe(5);
            expect(player.getState()['numInkableCards']).toBe(5);
        });

        it('addLore flows through the accessor and state (M1 fix)', async function () {
            const player = await setupRealPlayer();

            // Reset to known baseline: lore starts at 0 after game init.
            player.lore = 0;
            player.addLore(5);

            expect(player.lore).toBe(5);
            expect(player.getState()['lore']).toBe(5);
        });

        it('id (parent-decorated): direct assignment writes through to player.state', async function () {
            const player = await setupRealPlayer();

            player.id = 'overridden-player-id';

            expect(player.id).toBe('overridden-player-id');
            expect(player.getState()['id']).toBe('overridden-player-id');
        });

        it('parent-decorated id round-trips through getState/setState', async function () {
            const player = await setupRealPlayer();

            player.id = 'snapshot-id';
            const captured = player.getState();

            player.id = 'mutated';
            expect(player.id).toBe('mutated');

            player.setState(captured);

            expect(player.id).toBe('snapshot-id');
        });

        it('uuid (parent-decorated, set-once): is set to a non-empty string after registration and round-trips through state', async function () {
            const player = await setupRealPlayer();

            expect(typeof player.uuid).toBe('string');
            expect(player.uuid.length).toBeGreaterThan(0);

            const captured = player.getState();
            expect(captured['uuid']).toBe(player.uuid);

            // setState restores cleanly even though the decorator's setter is set-once.
            // copyState writes directly to state, bypassing the setter — verifies the assertion
            // doesn't gate snapshot restore.
            player.setState(captured);
            expect(player.uuid).toBe(captured['uuid']);
        });
    });
});
