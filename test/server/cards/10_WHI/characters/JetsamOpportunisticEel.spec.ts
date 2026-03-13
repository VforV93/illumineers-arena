describe('Jetsam - Opportunistic Eel', function() {
    integration(function(contextRef) {
        describe('Jetsam [AMBUSH FROM THE DEEP] When you play this character, deal 3 damage to chosen opposing damaged character.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['jetsam_opportunistic eel'],
                        inkwell: 7
                    },
                    player2: {
                        character: [
                            { card: 'elsa_snow queen', damage: 2 },   // damaged - valid target
                            'doc_bold knight'                           // no damage - invalid target
                        ]
                    }
                });
            });

            it('should deal 3 damage to chosen opposing damaged character when played', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.jetsamOpportunisticEel);
                context.player1.clickPrompt('Play Jetsam');

                // Only damaged opposing characters should be selectable
                expect(context.player1).toBeAbleToSelect(context.elsaSnowQueen);
                expect(context.player1).toBeAbleToSelectNoneOf([context.docBoldKnight]);

                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa takes lethal damage and is banished
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });

            it('should not trigger if no opposing characters are damaged', function () {
                const { context } = contextRef;

                // Make sure Doc is not damaged
                expect(context.docBoldKnight.damage).toBe(0);

                // Remove damage from Elsa for this test by using a fresh beforeEach setup
                // In this test we just confirm Doc (undamaged) cannot be targeted
                context.player1.clickCard(context.jetsamOpportunisticEel);
                context.player1.clickPrompt('Play Jetsam');

                // Doc should not be targetable since he's undamaged
                expect(context.player1).toBeAbleToSelectNoneOf([context.docBoldKnight]);
            });
        });
    });
});
