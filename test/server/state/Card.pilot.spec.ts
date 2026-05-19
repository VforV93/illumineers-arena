// Round-trip integration test for Phase B PR 7 (Card Pilot): @statePrimitive adoption on
// Card.nextAbilityIdx. First field migrated on Card; locks the pattern for the mixin pilot (PR 8).

describe('Card state round-trip — Pilot (Phase B PR 7)', function () {
    integration(function (contextRef) {
        async function setupRealCard() {
            const { deckBuilder } = contextRef.internalClasses;
            const { player1Object: player1, startGameAsync } = contextRef.context;

            const [deck1] = deckBuilder.customDeck(1, {}, 'setup');
            const [deck2] = deckBuilder.customDeck(2, {}, 'setup');
            contextRef.context.player1.selectDeck(deck1);
            contextRef.context.player2.selectDeck(deck2);

            await startGameAsync();

            const cards = player1.deckZone.cards;
            if (!cards || cards.length === 0) {
                throw new Error('No cards available in deckZone post-setup; test harness needs adjustment');
            }
            return cards[0] as any;
        }

        it('nextAbilityIdx: starts at the post-init value and is readable via accessor', async function () {
            const card = await setupRealCard();
            expect(typeof card.nextAbilityIdx).toBe('number');
            expect(card.getState()['nextAbilityIdx']).toBe(card.nextAbilityIdx);
        });

        it('nextAbilityIdx: direct assignment writes through to state', async function () {
            const card = await setupRealCard();

            card.nextAbilityIdx = 42;

            expect(card.nextAbilityIdx).toBe(42);
            expect(card.getState()['nextAbilityIdx']).toBe(42);
        });

        it('nextAbilityIdx: round-trips through getState/setState', async function () {
            const card = await setupRealCard();

            card.nextAbilityIdx = 7;
            const captured = card.getState();

            card.nextAbilityIdx = 100;
            expect(card.nextAbilityIdx).toBe(100);

            card.setState(captured);

            expect(card.nextAbilityIdx).toBe(7);
            expect(card.getState()['nextAbilityIdx']).toBe(7);
        });

        it('nextAbilityIdx: increment via ++ operator works through accessor', async function () {
            const card = await setupRealCard();

            card.nextAbilityIdx = 0;
            card.nextAbilityIdx++;
            card.nextAbilityIdx++;
            card.nextAbilityIdx++;

            expect(card.nextAbilityIdx).toBe(3);
            expect(card.getState()['nextAbilityIdx']).toBe(3);
        });
    });
});
