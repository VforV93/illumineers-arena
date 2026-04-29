describe('Kida Crystal Scion', function () {
    integration(function (contextRef) {
        describe('[Flood of Power] - each player may put up to 5 cards from discard into inkwell', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['kida_crystal scion'],
                        discard: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 8
                    },
                    player2: {
                        discard: ['pete_games referee']
                    }
                });
            });

            it('should allow player1 to put cards from their discard into inkwell', function () {
                const { context } = contextRef;

                const inkwellSizeBefore = context.player1.inkwell.length;

                context.player1.clickCard(context.kidaCrystalScion);
                context.player1.clickPrompt('Play Kida');

                // Player1 selects cards from discard to ink
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Done');

                // Player2 passes their selection
                context.player2.clickPrompt('Choose nothing');

                expect(context.player1.inkwell.length).toBeGreaterThan(inkwellSizeBefore - 8); // ink spent - 8 + 2 inks added
                expect(context.elsaSnowQueen).toBeInZone('inkwell');
                expect(context.docBoldKnight).toBeInZone('inkwell');
            });

            it('should allow player2 to pass their optional inkwell selection', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.kidaCrystalScion);
                context.player1.clickPrompt('Play Kida');

                // Player1 passes
                context.player1.clickPrompt('Choose nothing');

                // Player2 passes too
                context.player2.clickPrompt('Choose nothing');

                // Pete stays in discard
                expect(context.peteGamesReferee).toBeInZone('discard');
            });
        });

        describe('[The Path Revealed] - look at top 2 cards, keep 1, put 1 on bottom', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['kida_crystal scion'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'pete_games referee'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should let player pick 1 of top 2 cards for hand when ability is used', function () {
                const { context } = contextRef;

                const handSizeBefore = context.player1.hand.length;
                const deckSizeBefore = context.player1.deck.length;

                context.player1.clickCard(context.kidaCrystalScion);
                context.player1.clickPrompt('[The Path Revealed] 7 <INK_COST> — Look at the top 2 cards of your deck. Put one into your hand and the other on the bottom of your deck.');

                // Choose elsa (top card) for hand via display card prompt
                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(handSizeBefore + 1);
                // Deck loses 2 (looked at) but gains back 1 (returned to bottom) = net -1
                expect(context.player1.deck.length).toBe(deckSizeBefore - 1);
            });
        });
    });
});
