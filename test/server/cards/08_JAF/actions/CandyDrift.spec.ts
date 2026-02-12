describe('Candy Drift', function() {
    integration(function(contextRef) {
        describe('Draw a card. Chosen character of yours gets +5 <STRENGTH> this turn. At the end of your turn, banish them.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['candy drift'],
                        character: ['pete_games referee', 'reuben_sandwich expert'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'basil_practiced detective'],
                        inkwell: 3
                    },
                    player2: {
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should draw a card, give chosen character +5 strength, and banish them at end of turn', function () {
                const { context } = contextRef;

                const pete = context.peteGamesReferee;
                const initialStrength = pete.getStrength();
                const handSizeBefore = context.player1.hand.length;

                context.player1.clickCard(context.candyDrift);
                context.player1.clickPrompt('Play Candy Drift');

                expect(context.player1).toBeAbleToSelectExactly([pete, context.reubenSandwichExpert]);
                context.player1.clickCard(pete);

                expect(pete.getStrength()).toBe(initialStrength + 5);
                expect(context.player1.hand.length).toBe(handSizeBefore);

                context.player1.passAction();
                context.player2.passAction();

                expect(pete).toBeInZone('discard');
            });
        });
    });
});
