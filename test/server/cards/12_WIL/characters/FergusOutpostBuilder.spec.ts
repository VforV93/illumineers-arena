describe('Fergus Outpost Builder', function () {
    integration(function (contextRef) {
        describe('[Just the Spot] - plays a location from hand for free when exerted', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['fergus_outpost builder'],
                        // pizza planet: cost=2 (≤4) — valid for free play
                        hand: ['pizza planet_spaceport'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should allow playing a location from hand for free when Fergus becomes exerted', function () {
                const { context } = contextRef;

                // Quest Fergus — he becomes exerted and triggers Just the Spot
                context.player1.clickCard(context.fergusOutpostBuilder);
                context.player1.clickPrompt('Quest');

                // Optional: trigger to play a location for free
                context.player1.clickPrompt('Trigger');

                // Select pizza planet from hand
                context.player1.clickCard(context.pizzaPlanetSpaceport);
                context.player1.clickPrompt('Play Pizza Planet');

                expect(context.pizzaPlanetSpaceport).toBeInZone('location');
                // No ink was spent for the location (free)
                expect(context.player1.exertedInkCount).toBe(0);
            });

            it('should pass the optional location play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.fergusOutpostBuilder);
                context.player1.clickPrompt('Quest');

                context.player1.clickPrompt('Pass');

                expect(context.pizzaPlanetSpaceport).toBeInZone('hand');
            });
        });

        describe('[Hold Fast] - deals 4 damage when at a location that is banished in a challenge', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['fergus_outpost builder'],
                        // Pizza Planet: W=7, set damage to 6 so Doc (S=1) can finish it
                        location: [{ card: 'pizza planet_spaceport', damage: 6, charactersIn: ['fergus_outpost builder'] }]
                    },
                    player2: {
                        character: ['doc_bold knight', 'pete_games referee']
                    }
                });
            });

            it('should deal 4 damage to a chosen character when the location Fergus is at is banished', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // Doc challenges Pizza Planet — delivers last 1 damage (6+1=7 ≥ 7 WP → banished)
                context.player2.clickCard(context.docBoldKnight);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.pizzaPlanetSpaceport);

                // Pizza Planet banished via challenge — Hold Fast triggers (Fergus was at that location)
                // Optional trigger
                context.player1.clickPrompt('Trigger');

                // Choose Pete to take 4 damage
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.damage).toBe(4);
            });
        });
    });
});
