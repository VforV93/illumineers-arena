describe('Leviathan\'s Lair Dangerous Ground', function () {
    integration(function (contextRef) {
        describe('[Lost to the Dunes] - opponent must banish one of their characters when this location is banished', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Location W:4; Mr. Incredible S:4 will banish it
                        location: ['leviathan\'s lair_dangerous ground'],
                        character: ['elsa_snow queen', 'pete_games referee']
                    },
                    player2: {
                        character: ['mr. incredible_taking out the trash']
                    }
                });
            });

            it('should prompt player1 to banish one of their characters when the location is banished', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // Mr. Incredible S:4 >= W:4 → location is banished
                context.player2.clickCard(context.mrIncredibleTakingOutTheTrash);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.leviathansLairDangerousGround);

                expect(context.leviathansLairDangerousGround).toBeInZone('discard');

                // [Lost to the Dunes] fires: player1 must choose one of their characters to banish
                expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen, context.peteGamesReferee]);
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee).toBeInZone('discard');
                expect(context.elsaSnowQueen).toBeInZone('character');
            });
        });

        describe('[Lost to the Dunes] - no effect when player1 has no characters in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // No characters for player1
                        location: ['leviathan\'s lair_dangerous ground']
                    },
                    player2: {
                        character: ['mr. incredible_taking out the trash']
                    }
                });
            });

            it('should auto-resolve with no banishment when player1 has no characters', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.mrIncredibleTakingOutTheTrash);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.leviathansLairDangerousGround);

                expect(context.leviathansLairDangerousGround).toBeInZone('discard');

                // No characters for player1 to banish — ability resolves with no effect
                // Mr. Incredible should still be in play (locations deal no damage in challenges)
                expect(context.mrIncredibleTakingOutTheTrash).toBeInZone('character');
            });
        });
    });
});
