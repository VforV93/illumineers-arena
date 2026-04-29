describe('Fire the Cannons!', function () {
    integration(function (contextRef) {
        describe('Deal 2 damage to chosen character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['fire the cannons!'],
                        inkwell: 2
                    },
                    player2: {
                        character: ['elsa_snow queen', 'yzma_scary beyond all reason']
                    }
                });
            });

            it('should deal 2 damage to chosen character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.fireTheCannons);
                context.player1.clickPrompt('Play Fire the Cannons!');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.damage).toBe(2);
                expect(context.yzmaScaryBeyondAllReason.damage).toBe(0);
            });

            it('should banish a character when damage meets or exceeds willpower', function () {
                const { context } = contextRef;

                // Elsa W:3; 2 damage is not enough to banish
                context.player1.clickCard(context.fireTheCannons);
                context.player1.clickPrompt('Play Fire the Cannons!');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('character');
                expect(context.elsaSnowQueen.damage).toBe(2);
            });
        });
    });
});
