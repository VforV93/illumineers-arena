// Round-trip integration test for Phase B PR 3: @stateRefRequired adoption on
// the 5 Player zone refs (handZone, inkwellZone, discardZone, outsideTheGameZone, deckZone).
// Verifies (a) the public getters still return non-null instances post-migration,
// (b) state contains GameObjectRefs as expected, (c) getState/setState round-trips
// preserve resolved-instance identity.

describe('Player zone refs round-trip (Phase B PR 3)', function () {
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

        it('all 5 zone getters return non-null resolved instances', async function () {
            const player = await setupRealPlayer();

            expect(player.handZone).toBeTruthy();
            expect(player.inkwellZone).toBeTruthy();
            expect(player.discardZone).toBeTruthy();
            expect(player.outsideTheGameZone).toBeTruthy();
            expect(player.deckZone).toBeTruthy();
        });

        it('state holds GameObjectRefs (isRef: true) for each zone', async function () {
            const player = await setupRealPlayer();
            const state = player.getState() as any;

            for (const key of ['handZone', 'inkwellZone', 'discardZone', 'outsideTheGameZone', 'deckZone']) {
                expect(state[key]).toBeTruthy();
                expect(state[key].isRef).toBe(true);
                expect(typeof state[key].uuid).toBe('string');
            }
        });

        it('getState/setState round-trips zone-ref identity for all 5 zones', async function () {
            const player = await setupRealPlayer();

            const captured = player.getState();
            const handZoneBefore = player.handZone;
            const inkwellZoneBefore = player.inkwellZone;
            const discardZoneBefore = player.discardZone;
            const outsideZoneBefore = player.outsideTheGameZone;
            const deckZoneBefore = player.deckZone;

            // setState restores from the captured snapshot.
            player.setState(captured);

            expect(player.handZone).toBe(handZoneBefore);
            expect(player.inkwellZone).toBe(inkwellZoneBefore);
            expect(player.discardZone).toBe(discardZoneBefore);
            expect(player.outsideTheGameZone).toBe(outsideZoneBefore);
            expect(player.deckZone).toBe(deckZoneBefore);
        });
    });
});
