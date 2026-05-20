// Round-trip integration test for Phase B PR 11: WithUnderZone mixin migrated to @stateRef.

describe('UnderZone mixin state round-trip (Phase B PR 11)', function () {
    integration(function (contextRef) {
        async function setupUnderZoneCard(): Promise<any> {
            const { deckBuilder } = contextRef.internalClasses;
            const { player1Object: player1, startGameAsync } = contextRef.context;

            const [deck1] = deckBuilder.customDeck(1, {}, 'setup');
            const [deck2] = deckBuilder.customDeck(2, {}, 'setup');
            contextRef.context.player1.selectDeck(deck1);
            contextRef.context.player2.selectDeck(deck2);

            await startGameAsync();

            const cards = player1.deckZone.cards as any[];
            const card = cards.find((c) => 'underZone' in c && typeof c.setUnderZoneEnabled === 'function');
            if (!card) {
                throw new Error('No card with WithUnderZone mixin found in deckZone');
            }
            return card;
        }

        it('underZone: starts at null after construction (zone not enabled yet)', async function () {
            const card = await setupUnderZoneCard();

            expect(card.underZone).toBeNull();
            const state = card.getState() as any;
            expect(state.underZone == null).toBe(true);
        });

        it('setUnderZoneEnabled(true) populates the accessor and state ref', async function () {
            const card = await setupUnderZoneCard();

            card.setUnderZoneEnabled(true);

            expect(card.underZone).not.toBeNull();
            const state = card.getState() as any;
            expect(state.underZone).toBeTruthy();
            // State now stores the GameObjectId (uuid string) directly, not a GameObjectRef object.
            expect(typeof state.underZone).toBe('string');
        });

        it('round-trips through getState/setState', async function () {
            const card = await setupUnderZoneCard();

            card.setUnderZoneEnabled(true);
            const enabledZone = card.underZone;
            const captured = card.getState();

            card.setUnderZoneEnabled(false);
            expect(card.underZone).toBeNull();

            card.setState(captured);
            expect(card.underZone).toBe(enabledZone);
        });
    });
});
