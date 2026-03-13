describe('The Great Illuminary Abandoned Laboratory', function() {
    integration(function(contextRef) {
        describe('The Great Illuminary Abandoned Laboratory\'s ability [STARTLING DISCOVERY] Characters gain "Exert — Draw a card" while here.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: [
                            {
                                card: 'the great illuminary_abandoned laboratory',
                                charactersIn: ['elsa_snow queen']
                            }
                        ],
                        character: ['elsa_snow queen'],
                        deck: ['doc_bold knight', 'stitch_carefree surfer', 'basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should grant draw ability to characters at the location', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                // Elsa is at the location and should have the draw ability
                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.player1).toHaveEnabledPromptButton('<EXERT> — Draw a card.');
                context.player1.clickPrompt('<EXERT> — Draw a card.');

                // Elsa should be exerted and a card drawn
                expect(context.elsaSnowQueen.exerted).toBeTrue();
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);
            });
        });

        describe('The Great Illuminary - character not at the location', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: ['the great illuminary_abandoned laboratory'],
                        character: ['elsa_snow queen'],  // not at the location
                        deck: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not grant draw ability to characters not at the location', function () {
                const { context } = contextRef;

                // Elsa is NOT at the location - should not have the draw ability
                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.player1).not.toHaveEnabledPromptButton('<EXERT> — Draw a card.');
            });
        });
    });
});
