describe('Nick Wilde - Persistent Investigator', function() {
    integration(function(contextRef) {
        describe('[CASE CLOSED] when a Detective banishes in a challenge', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['nick wilde_persistent investigator'],
                        deck: ['elsa_snow queen', 'stitch_rock star']
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', exerted: true }]
                    }
                });
            });

            it('should draw a card', function () {
                const { context } = contextRef;
                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.nickWildePersistentInvestigator);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.docBoldKnight);

                expect(context.docBoldKnight).toBeInZone('discard');
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });
        });

        describe('[CASE CLOSED] when a non-Detective banishes a character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['nick wilde_persistent investigator', 'maleficent_monstrous dragon'],
                        deck: ['elsa_snow queen', 'stitch_rock star']
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', exerted: true }]
                    }
                });
            });

            it('should not draw a card', function () {
                const { context } = contextRef;
                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.maleficentMonstrousDragon);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.docBoldKnight);

                expect(context.docBoldKnight).toBeInZone('discard');
                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });
    });
});
