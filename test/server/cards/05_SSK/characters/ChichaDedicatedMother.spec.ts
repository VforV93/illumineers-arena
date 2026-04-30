describe('Chicha Dedicated Mother', function () {
    integration(function (contextRef) {
        describe('[ONE ON THE WAY] During your turn, when you put a card into your inkwell, if it\'s the second card you\'ve put into your inkwell this turn, you may draw a card.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['chicha_dedicated mother'],
                        hand: ['sail the azurite sea', 'elsa_snow queen', 'basil_practiced detective'],
                        deck: ['doc_bold knight', 'pete_born to cheat'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should offer to draw a card when the second card is put into the inkwell this turn', function () {
                const { context } = contextRef;

                const handSizeBefore = context.player1.hand.length;

                // Play Sail the Azurite Sea (cost 2): allows extra ink + draws 1
                context.player1.clickCard(context.sailTheAzuriteSea);
                context.player1.clickPrompt('Play Sail the Azurite Sea');

                // Ink the first card (Elsa)
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Ink');

                // Ink the second card (Basil) — Chicha's ability triggers
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Ink');

                // Chicha's optional trigger: draw a card
                context.player1.clickPrompt('Trigger');

                expect(context.elsaSnowQueen).toBeInZone('inkwell');
                expect(context.basilPracticedDetective).toBeInZone('inkwell');
                // Sail drew 1 + Chicha drew 1 = hand increased by 2, minus 3 spent (sail + elsa + basil) + 2 drawn = handSizeBefore - 1
                expect(context.player1.hand.length).toBe(handSizeBefore - 1);
            });

            it('should allow passing on the optional draw', function () {
                const { context } = contextRef;

                const handSizeBefore = context.player1.hand.length;

                context.player1.clickCard(context.sailTheAzuriteSea);
                context.player1.clickPrompt('Play Sail the Azurite Sea');

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Ink');

                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Ink');

                // Pass on the optional draw
                context.player1.clickPrompt('Pass');

                expect(context.elsaSnowQueen).toBeInZone('inkwell');
                expect(context.basilPracticedDetective).toBeInZone('inkwell');
                // Sail drew 1, Chicha passed: hand = handSizeBefore - 3 + 1 = handSizeBefore - 2
                expect(context.player1.hand.length).toBe(handSizeBefore - 2);
            });
        });
    });
});
