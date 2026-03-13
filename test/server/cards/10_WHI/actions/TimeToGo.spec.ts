describe('Time To Go!', function() {
    integration(function(contextRef) {
        describe('Time To Go! - banish chosen character to draw 2 cards, or 3 if they had a card under them', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['time to go!'],
                        // gaston_frightful bully has Boost 2
                        character: ['elsa_snow queen', 'gaston_frightful bully'],
                        deck: ['doc_bold knight', 'stitch_carefree surfer', 'basil_practiced detective', 'pete_games referee'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should banish chosen character and draw 2 cards when no card is under them', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.timeToGo);
                context.player1.clickPrompt('Play Time To Go!');

                // Neither has a card under; both should be selectable
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.gastonFrightfulBully]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should be banished
                expect(context.elsaSnowQueen).toBeInZone('discard');
                // Should draw 2 cards (no card under Elsa)
                // Hand: -1 (played Time To Go) + 2 (draw) = initialHandSize + 1
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 2);
                expect(context.player1.deck.length).toBe(initialDeckSize - 2);
            });

            it('should draw 3 cards when the banished character had a card under them', function () {
                const { context } = contextRef;

                // Use Boost to put a card under Gaston first (this exerts Gaston)
                context.player1.clickCard(context.gastonFrightfulBully);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                expect(context.gastonFrightfulBully.hasCardUnder()).toBeTrue();

                const handSizeAfterBoost = context.player1.hand.length;
                const deckSizeAfterBoost = context.player1.deck.length;

                context.player1.clickCard(context.timeToGo);
                context.player1.clickPrompt('Play Time To Go!');

                context.player1.clickCard(context.gastonFrightfulBully);

                // Gaston should be banished
                expect(context.gastonFrightfulBully).toBeInZone('discard');
                // Should draw 3 cards (Gaston had a card under)
                // Hand: -1 (played Time To Go) + 3 (draw) = handSizeAfterBoost + 2
                expect(context.player1.hand.length).toBe(handSizeAfterBoost - 1 + 3);
                expect(context.player1.deck.length).toBe(deckSizeAfterBoost - 3);
            });
        });
    });
});
