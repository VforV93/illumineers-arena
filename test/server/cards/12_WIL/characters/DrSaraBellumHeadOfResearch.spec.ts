describe('Dr. Sara Bellum Head of Research', function () {
    integration(function (contextRef) {
        describe('[Scientific Scrutiny] - put on top keeps the card at top of deck', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dr. sara bellum_head of research'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should keep the top card on top when "Put on top" is chosen', function () {
                const { context } = contextRef;

                const topCard = context.player1.deck[0];
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.drSaraBellumHeadOfResearch);
                context.player1.clickPrompt('Play Dr. Sara Bellum');

                context.player1.clickPerCardButton('Put on top');

                expect(context.player1.deck.length).toBe(initialDeckSize);
                expect(context.player1.deck[0]).toBe(topCard);
            });
        });

        describe('[Scientific Scrutiny] - put on bottom moves the top card to bottom', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dr. sara bellum_head of research'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should move the top card to the bottom when "Put on bottom" is chosen', function () {
                const { context } = contextRef;

                const topCard = context.player1.deck[0];
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.drSaraBellumHeadOfResearch);
                context.player1.clickPrompt('Play Dr. Sara Bellum');

                context.player1.clickPerCardButton('Put on bottom');

                expect(context.player1.deck.length).toBe(initialDeckSize);
                expect(context.player1.deck[context.player1.deck.length - 1]).toBe(topCard);
            });
        });
    });
});
