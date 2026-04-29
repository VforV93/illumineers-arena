describe('Goofy Determined Traveler', function () {
    integration(function (contextRef) {
        describe('[Falling Rocks] - may deal 1 damage on quest if another char was played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['goofy_determined traveler'],
                        hand: ['mr. incredible_bob parr'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should trigger optional damage when another character was played this turn', function () {
                const { context } = contextRef;

                // Play a character first
                context.player1.clickCard(context.mrIncredibleBobParr);
                context.player1.clickPrompt('Play Mr. Incredible');

                // Quest with Goofy
                context.player1.clickCard(context.goofyDeterminedTraveler);
                context.player1.clickPrompt('Quest');

                // Select Pete as target
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.damage).toBe(1);
            });

            it('should not trigger when passing the optional', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.mrIncredibleBobParr);
                context.player1.clickPrompt('Play Mr. Incredible');

                context.player1.clickCard(context.goofyDeterminedTraveler);
                context.player1.clickPrompt('Quest');

                context.player1.clickPrompt('Choose nothing');

                expect(context.peteGamesReferee.damage).toBe(0);
            });
        });

        describe('[Falling Rocks] - no trigger without another character played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['goofy_determined traveler'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not trigger when no other character was played this turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.goofyDeterminedTraveler);
                context.player1.clickPrompt('Quest');

                // No prompt — condition not met
                expect(context.peteGamesReferee.damage).toBe(0);
            });
        });
    });
});
