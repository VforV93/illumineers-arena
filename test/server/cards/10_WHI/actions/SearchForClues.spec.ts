describe('Search For Clues', function() {
    integration(function(contextRef) {
        describe('Search For Clues - player with most cards in hand discards 2, with Detective character gains 1 lore', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['search for clues', 'elsa_snow queen', 'doc_bold knight', 'stitch_carefree surfer'],  // 4 cards
                        character: ['basil_practiced detective'],  // Detective in play
                        lore: 0,
                        inkwell: 5
                    },
                    player2: {
                        hand: ['pete_games referee']  // 1 card
                    }
                });
            });

            it('should have the player with most cards discard 2, and gain 1 lore with Detective in play', function () {
                const { context } = contextRef;

                expect(context.player1.lore).toBe(0);

                context.player1.clickCard(context.searchForClues);
                context.player1.clickPrompt('Play Search for Clues');

                // Player 1 has more cards and must discard 2
                expect(context.player1).toHavePrompt('Choose 2 cards to discard for Search for Clues\'s effect');
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Done');

                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.docBoldKnight).toBeInZone('discard');

                // With a Detective in play, gain 1 lore
                expect(context.player1.lore).toBe(1);
            });
        });

        describe('Search For Clues - no Detective character in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['search for clues', 'elsa_snow queen', 'doc_bold knight', 'stitch_carefree surfer'],
                        lore: 0,
                        inkwell: 4
                    },
                    player2: {
                        hand: ['pete_games referee']
                    }
                });
            });

            it('should not gain lore when no Detective character is in play', function () {
                const { context } = contextRef;

                expect(context.player1.lore).toBe(0);

                context.player1.clickCard(context.searchForClues);
                context.player1.clickPrompt('Play Search for Clues');

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Done');

                // No Detective in play, so no lore gained
                expect(context.player1.lore).toBe(0);
            });
        });
    });
});
