describe('Strength of a Raging Fire', function () {
    integration(function (contextRef) {
        describe('Deal damage equal to the number of characters in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['strength of a raging fire'],
                        // 2 characters in play → 2 damage
                        character: ['elsa_snow queen', 'pete_born to cheat'],
                        inkwell: 5
                    },
                    player2: {
                        // Yzma W:4; 2 damage < 4 → survives
                        character: ['yzma_scary beyond all reason']
                    }
                });
            });

            it('should deal damage equal to number of player characters in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.strengthOfARagingFire);
                context.player1.clickPrompt('Play Strength of a Raging Fire');
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                // Player1 has 2 characters → deal 2 damage to Yzma (W:4)
                expect(context.yzmaScaryBeyondAllReason.damage).toBe(2);
                expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
            });
        });

        describe('with only 1 character in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['strength of a raging fire'],
                        character: ['pete_born to cheat'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should deal 1 damage with 1 character in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.strengthOfARagingFire);
                context.player1.clickPrompt('Play Strength of a Raging Fire');
                context.player1.clickCard(context.elsaSnowQueen);

                // 1 character → 1 damage; Elsa W:3 → survives with 1 damage
                expect(context.elsaSnowQueen.damage).toBe(1);
            });
        });
    });
});
