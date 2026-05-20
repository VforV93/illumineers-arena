// Round-trip integration test for Phase B PR 8 (Mixin Pilot — FreshInk).
// First proof that @statePrimitive works inside a TypeScript mixin function (anonymous returned class).
// Validates: (1) the field is decorator-managed (writes flow through state),
//            (2) copyState walks the mixin's metadata correctly via the prototype chain,
//            (3) the mixin's get/set methods work via the new accessor.

describe('FreshInk mixin state round-trip — Mixin Pilot (Phase B PR 8)', function () {
    integration(function (contextRef) {
        async function setupFreshInkCard(): Promise<any> {
            const { deckBuilder } = contextRef.internalClasses;
            const { player1Object: player1, startGameAsync } = contextRef.context;

            const [deck1] = deckBuilder.customDeck(1, {}, 'setup');
            const [deck2] = deckBuilder.customDeck(2, {}, 'setup');
            contextRef.context.player1.selectDeck(deck1);
            contextRef.context.player2.selectDeck(deck2);

            await startGameAsync();

            const cards = player1.deckZone.cards as any[];
            const freshInkCard = cards.find((c) => 'freshInk' in c || (typeof c.hasFreshInk === 'function' && c.hasFreshInk()));
            if (!freshInkCard) {
                throw new Error('No card with WithFreshInk mixin found in deckZone; harness needs adjustment');
            }
            return freshInkCard;
        }

        it('freshInk: starts at null after construction', async function () {
            const card = await setupFreshInkCard();

            expect(card.freshInk).toBeNull();
            expect(card.isFreshInk).toBe(false);
        });

        it('makeFreshInk()/dry() write through the new accessor to state', async function () {
            const card = await setupFreshInkCard();

            card.makeFreshInk();
            expect(card.freshInk).toBe(true);
            expect(card.getState()['freshInk']).toBe(true);
            expect(card.isFreshInk).toBe(true);

            card.dry();
            expect(card.freshInk).toBe(false);
            expect(card.getState()['freshInk']).toBe(false);
            expect(card.isFreshInk).toBe(false);
        });

        it('freshInk round-trips through getState/setState (proves copyState walks the mixin metadata)', async function () {
            const card = await setupFreshInkCard();

            card.makeFreshInk();
            const captured = card.getState();

            card.dry();
            expect(card.freshInk).toBe(false);

            card.setState(captured);

            expect(card.freshInk).toBe(true);
            expect(card.getState()['freshInk']).toBe(true);
        });
    });
});
