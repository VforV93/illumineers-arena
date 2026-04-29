describe('Flotsam Ursula\'s Baby', function () {
    integration(function (contextRef) {
        describe('[QUICK ESCAPE] When this character is banished in a challenge, return this card to your hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Flotsam W:2; elsa S:2 = W:2 → Flotsam banished
                        character: [{ card: 'flotsam_ursula\'s "baby"', exerted: true }]
                    },
                    player2: {
                        // Elsa S:2, W:3; Flotsam S:4 ≥ W:3 → elsa also banished
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should return Flotsam to hand when banished in a challenge', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.elsaSnowQueen);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.flotsamUrsulasBaby);

                // Non-optional — Flotsam auto-returns to hand
                expect(context.flotsamUrsulasBaby).toBeInZone('hand');
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });

        describe('[OMINOUS PAIR] Your characters named Jetsam gain "When this character is banished in a challenge, return this card to your hand"', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Flotsam enables OMINOUS PAIR; Jetsam W:4 receives the ability
                        // Jetsam W:4; yzma S:4 = W:4 → Jetsam banished
                        character: ['flotsam_ursula\'s "baby"', { card: 'jetsam_ursula\'s "baby"', exerted: true }]
                    },
                    player2: {
                        // Yzma S:4, W:4; Jetsam S:2 < W:4 → yzma not banished
                        character: ['yzma_scary beyond all reason']
                    }
                });
            });

            it('should return Jetsam to hand when banished in a challenge (via OMINOUS PAIR)', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.jetsamUrsulasBaby);

                // Non-optional — Jetsam auto-returns to hand via OMINOUS PAIR ability
                expect(context.jetsamUrsulasBaby).toBeInZone('hand');
                expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
            });
        });
    });
});
