describe('Leviathan\'s Lair Dangerous Ground', function () {
    integration(function (contextRef) {
        describe('[Lost to the Dunes] - challenger (opponent) must banish one of their own characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Location W:4; Mr. Incredible S:4 will banish it
                        location: ['leviathan\'s lair_dangerous ground']
                    },
                    player2: {
                        // Two characters so player2 has a real choice
                        character: ['mr. incredible_taking out the trash', 'pete_games referee']
                    }
                });
            });

            it('should prompt player2 (the opponent) to banish one of their characters when the location is banished', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // Mr. Incredible S:4 >= W:4 → location is banished
                context.player2.clickCard(context.mrIncredibleTakingOutTheTrash);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.leviathansLairDangerousGround);

                expect(context.leviathansLairDangerousGround).toBeInZone('discard');

                // [Lost to the Dunes] fires: player2 (opponent of location controller) must choose one of their characters to banish
                expect(context.player2).toBeAbleToSelectAllOf([context.mrIncredibleTakingOutTheTrash, context.peteGamesReferee]);
                context.player2.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee).toBeInZone('discard');
                expect(context.mrIncredibleTakingOutTheTrash).toBeInZone('character');
            });
        });

        describe('[Lost to the Dunes] - challenger is the only character and must banish themselves', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: ['leviathan\'s lair_dangerous ground']
                    },
                    player2: {
                        // Only one character — the challenger must also banish themselves
                        character: ['mr. incredible_taking out the trash']
                    }
                });
            });

            it('should force player2 to banish their only character (the challenger) when no other characters exist', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.mrIncredibleTakingOutTheTrash);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.leviathansLairDangerousGround);

                expect(context.leviathansLairDangerousGround).toBeInZone('discard');

                // [Lost to the Dunes] fires: player2 must banish a character — only Mr. Incredible is available
                expect(context.player2).toBeAbleToSelect(context.mrIncredibleTakingOutTheTrash);
                context.player2.clickCard(context.mrIncredibleTakingOutTheTrash);

                expect(context.mrIncredibleTakingOutTheTrash).toBeInZone('discard');
            });
        });
    });
});
