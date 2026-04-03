describe('Blast from Your Past', function() {
    integration(function(contextRef) {
        describe('Name a card, return all character cards with that name from discard to hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['blast from your past'],
                        discard: [
                            'elsa_snow queen',
                            'elsa_snow queen',
                            'doc_bold knight'
                        ]
                    },
                    player2: {}
                });
            });

            it('should return all copies of the named character from discard to hand', function () {
                const { context } = contextRef;

                // Find both Elsas from discard before playing
                const elsas = context.player1.discard.filter((card) => card.title === 'Elsa');
                expect(elsas.length).toBe(2);

                context.player1.clickCard(context.blastFromYourPast);
                context.player1.clickPrompt('Play Blast from Your Past');

                // Name Elsa Snow Queen
                context.player1.chooseListOption('Elsa Snow Queen');

                // Both Elsas should be in hand, Doc should stay in discard
                expect(elsas[0]).toBeInZone('hand');
                expect(elsas[1]).toBeInZone('hand');
                expect(context.docBoldKnight).toBeInZone('discard');
            });

            it('should return only the named character type', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.blastFromYourPast);
                context.player1.clickPrompt('Play Blast from Your Past');

                // Name Doc Bold Knight
                context.player1.chooseListOption('Doc Bold Knight');

                // Doc should be in hand
                expect(context.docBoldKnight).toBeInZone('hand');

                // Elsas should stay in discard
                const elsasInDiscard = context.player1.discard.filter((card) => card.title === 'Elsa');
                expect(elsasInDiscard.length).toBe(2);
            });
        });
    });
});
