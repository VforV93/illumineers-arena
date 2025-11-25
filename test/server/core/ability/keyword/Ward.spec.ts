describe('Elsa Snow Queen', function() {
    integration(function(contextRef) {
        describe('Elsa Snow Queen\'s `[FREEZE] <EXERT>` ability, exert ready opposing character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['fire the cannons!', 'elsa_the fifth spirit']
                    },
                    player2: {
                        character: ['the queen_cruelest of all', 'basil_practiced detective'],
                        hand: ['strength of a raging fire']
                    }
                });
            });

            it('should not be able to target `the queen_cruelest of all`', function () {
                const { context } = contextRef;
                expect(context.elsaSnowQueen).toBeInZone('character');
                expect(context.theQueenCruelestOfAll).toBeInZone('character');
                expect(context.basilPracticedDetective).toBeInZone('character');

                context.player1.clickCard(context['fireTheCannons!']);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);

                // player1 plays `Fire the Cannons!` and `the queen_cruelest of all` should not be targetable
                context.player1.clickPrompt('Play Fire the Cannons!');
                expect(context.player1).toBeAbleToSelectNoneOf([context.theQueenCruelestOfAll]);
                expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen, context.basilPracticedDetective]);
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.passAction();

                // player2 plays `Strength of a Raging Fire` and `the queen_cruelest of all` should be targetable
                context.player2.clickCard(context.strengthOfARagingFire);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Play Strength of a Raging Fire',
                    'Cancel'
                ]);

                context.player2.clickPrompt('Play Strength of a Raging Fire');
                expect(context.player2).toBeAbleToSelectAllOf([context.theQueenCruelestOfAll, context.elsaSnowQueen]);
            });
        });
    });
});