describe('Bullseye Loyal Horse', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Let's Ride] — pay 1 ink less if a character named Woody or Jessie is in play
        // =====================================================================
        describe('[Let\'s Ride] - cost reduced to 2 when Woody is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['woody_leader of the toys'],
                        hand: ['bullseye_loyal horse'],
                        inkwell: 2
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should cost 2 ink when Woody is in play (base 3 - 1 discount)', function () {
                const { context } = contextRef;

                // Only 2 ink available — play should succeed because discount reduces cost to 2
                context.player1.clickCard(context.bullseyeLoyalHorse);
                context.player1.clickPrompt('Play Bullseye');

                expect(context.bullseyeLoyalHorse).toBeInZone('character');
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });

        describe('[Let\'s Ride] - cost reduced to 2 when Jessie is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jessie_lively cowgirl'],
                        hand: ['bullseye_loyal horse'],
                        inkwell: 2
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should cost 2 ink when Jessie is in play (base 3 - 1 discount)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.bullseyeLoyalHorse);
                context.player1.clickPrompt('Play Bullseye');

                expect(context.bullseyeLoyalHorse).toBeInZone('character');
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });

        describe('[Let\'s Ride] - full cost when neither Woody nor Jessie is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['bullseye_loyal horse'],
                        inkwell: 3
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should cost 3 ink when neither Woody nor Jessie is in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.bullseyeLoyalHorse);
                context.player1.clickPrompt('Play Bullseye');

                expect(context.bullseyeLoyalHorse).toBeInZone('character');
                expect(context.player1.exertedInkCount).toBe(3);
            });
        });
    });
});
