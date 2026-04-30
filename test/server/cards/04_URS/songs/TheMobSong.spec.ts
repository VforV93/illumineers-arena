describe('The Mob Song', function () {
    integration(function (contextRef) {
        describe('Deal 3 damage to up to 3 chosen characters and/or locations', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the mob song'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['elsa_snow queen', 'pete_born to cheat', 'yzma_scary beyond all reason']
                    }
                });
            });

            it('should deal 3 damage to each of up to 3 chosen targets', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theMobSong);
                context.player1.clickPrompt('Play The Mob Song');

                // Select up to 3 targets
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickCard(context.peteBornToCheat);
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);
                context.player1.clickPrompt('Done');

                // Elsa W:3; 3 damage ≥ 3 → banished
                expect(context.elsaSnowQueen).toBeInZone('discard');
                // Pete W:3; 3 damage ≥ 3 → banished
                expect(context.peteBornToCheat).toBeInZone('discard');
                // Yzma W:4; 3 damage < 4 → survives
                expect(context.yzmaScaryBeyondAllReason.damage).toBe(3);
                expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
            });

            it('should allow choosing fewer than 3 targets', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theMobSong);
                context.player1.clickPrompt('Play The Mob Song');

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Done');

                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.peteBornToCheat).toBeInZone('character');
                expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
            });

            it('should allow choosing no targets', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theMobSong);
                context.player1.clickPrompt('Play The Mob Song');

                context.player1.clickPrompt('Choose nothing');

                expect(context.elsaSnowQueen).toBeInZone('character');
                expect(context.peteBornToCheat).toBeInZone('character');
                expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
            });
        });
    });
});
