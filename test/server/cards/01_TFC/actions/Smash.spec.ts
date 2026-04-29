describe('Smash', function () {
    integration(function (contextRef) {
        describe('Deal 3 damage to chosen character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['smash'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen', 'yzma_scary beyond all reason']
                    }
                });
            });

            it('should deal 3 damage to chosen character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.smash);
                context.player1.clickPrompt('Play Smash');
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa W:3; 3 damage = W:3 → banished
                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
            });

            it('should deal 3 damage without banishing a high-willpower character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.smash);
                context.player1.clickPrompt('Play Smash');
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                // Yzma W:4; 3 damage < 4 → survives
                expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
                expect(context.yzmaScaryBeyondAllReason.damage).toBe(3);
            });
        });
    });
});
