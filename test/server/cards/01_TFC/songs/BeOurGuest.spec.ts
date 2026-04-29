describe('Be Our Guest', function () {
    integration(function (contextRef) {
        describe('Look at top 4 cards, reveal a character and put it in hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['be our guest'],
                        deck: ['elsa_snow queen', 'pete_born to cheat', 'doc_bold knight', 'yzma_scary beyond all reason'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should reveal a character from top 4 and put it into hand', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.beOurGuest);
                context.player1.clickPrompt('Play Be Our Guest');

                // All 4 cards are characters — selectable
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.elsaSnowQueen, context.peteBornToCheat, context.docBoldKnight, context.yzmaScaryBeyondAllReason],
                    invalid: []
                });

                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);
                context.player1.chooseCardOrder();

                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandSize); // -1 played +1 drawn
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);
            });

            it('should allow choosing no character and return all to deck', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.beOurGuest);
                context.player1.clickPrompt('Play Be Our Guest');

                context.player1.clickPrompt('Take nothing');

                expect(context.player1.deck.length).toBe(initialDeckSize);
            });
        });

        describe('non-character cards in top 4 cannot be selected', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['be our guest'],
                        deck: ['dragon fire', 'smash', 'elsa_snow queen', 'let it go'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should only allow selecting character cards', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.beOurGuest);
                context.player1.clickPrompt('Play Be Our Guest');

                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.elsaSnowQueen],
                    invalid: [context.dragonFire, context.smash, context.letItGo]
                });

                context.player1.clickPrompt('Take nothing');
            });
        });
    });
});
