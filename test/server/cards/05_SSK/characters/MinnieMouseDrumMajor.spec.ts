describe('Minnie Mouse Drum Major', function () {
    integration(function (contextRef) {
        describe('[PARADE ORDER] When you play this character using Shift, you may search your deck for a character and put it on top of your deck.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['minnie mouse_drum major'],
                        character: ['minnie mouse_dazzling dancer'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should put a chosen character on top of the deck when played using Shift', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.minnieMouseDrumMajor);
                context.player1.clickPrompt('Play Minnie Mouse with Shift');
                context.player1.clickCard(context.minnieMouseDazzlingDancer);

                // Select Elsa from the deck search
                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);

                // Elsa should be on top of the deck
                expect(context.elsaSnowQueen).toBeInZone('deck');
                expect(context.player1.deck[0]).toBe(context.elsaSnowQueen);
            });

            it('should allow taking nothing', function () {
                const { context } = contextRef;

                const deckSizeBefore = context.player1.deck.length;

                context.player1.clickCard(context.minnieMouseDrumMajor);
                context.player1.clickPrompt('Play Minnie Mouse with Shift');
                context.player1.clickCard(context.minnieMouseDazzlingDancer);

                context.player1.clickPrompt('Take nothing');

                expect(context.player1.deck.length).toBe(deckSizeBefore);
            });
        });
    });
});
