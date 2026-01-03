describe('Prince Phillip Royal Explorer', function() {
    integration(function(contextRef) {
        describe('Prince Phillip Royal Explorer\'s Ward keyword, opponents can\'t choose this character except to challenge', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['prince phillip_royal explorer']
                    },
                    player2: {
                        character: ['elsa_snow queen'],
                        hand: ['fire the cannons!']
                    }
                });
            });

            it('should have Ward keyword', function () {
                const { context } = contextRef;

                expect(context.princePhillipRoyalExplorer).toBeInZone('character');
                expect(context.princePhillipRoyalExplorer.hasSomeKeyword('ward')).toBeTrue();
            });

            it('should not be targetable by opponent actions', function () {
                const { context } = contextRef;

                const princePhillip = context.princePhillipRoyalExplorer;

                // Pass player1's turn so player2 can act
                context.player1.passAction();

                // Player2 tries to use Fire the Cannons! but cannot target Prince Phillip (has Ward)
                context.player2.clickCard(context.fireTheCannons);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Play Fire the Cannons!');

                // Prince Phillip has Ward, so should not be targetable by opponent actions
                expect(context.player2).toBeAbleToSelectNoneOf([princePhillip]);
                expect(context.player2).toBeAbleToSelectAllOf([context.elsaSnowQueen]);
            });

            it('should be challengeable by opponent', function () {
                const { context } = contextRef;

                const princePhillip = context.princePhillipRoyalExplorer;

                // Quest with Prince Phillip to exert it (so it can be challenged)
                context.player1.clickCard(princePhillip);
                context.player1.clickPrompt('Quest');
                expect(princePhillip.exerted).toBe(true);

                // Pass player1's turn so player2 can act
                context.player1.passAction();

                // Player2 should be able to challenge Prince Phillip (Ward allows challenges)
                context.player2.clickCard(context.elsaSnowQueen);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Challenge');

                // Prince Phillip should be selectable as a challenge target (Ward doesn't prevent challenges)
                expect(context.player2).toBeAbleToSelectExactly([princePhillip]);
                context.player2.clickCard(princePhillip);

                // Challenge should proceed (Prince Phillip may be banished, but that's expected)
                // The important thing is that Ward didn't prevent the challenge
                expect(princePhillip).toBeInZone('discard');
            });
        });
    });
});
