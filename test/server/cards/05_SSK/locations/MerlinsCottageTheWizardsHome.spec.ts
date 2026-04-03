describe('Merlin\'s Cottage - The Wizard\'s Home', function() {
    integration(function(contextRef) {
        describe('[KNOWLEDGE IS POWER] Each player plays with the top card of their deck face up', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: ['merlin\'s cottage_the wizard\'s home'],
                        deck: ['elsa_snow queen', 'doc_bold knight']
                    },
                    player2: {
                        deck: ['maleficent_monstrous dragon', 'basil_practiced detective']
                    }
                });
            });

            it('should show the top card of both players\' decks', function () {
                const { context } = contextRef;

                // Both players' top cards should be shown
                expect(context.player1Object.isTopCardShown()).toBe(true);
                expect(context.player2Object.isTopCardShown()).toBe(true);

                // Opponent should be able to see player1's top card too
                expect(context.player1Object.isTopCardShown(context.player2Object)).toBe(true);
                expect(context.player2Object.isTopCardShown(context.player1Object)).toBe(true);
            });
        });
    });
});
