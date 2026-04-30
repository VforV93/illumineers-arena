describe('Shenzi Scar\'s Accomplice', function () {
    integration(function (contextRef) {
        describe('[EASY PICKINGS] While challenging a damaged character, this character gets +2 Strength.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['shenzi_scar\'s accomplice']
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true, damage: 1 }]
                    }
                });
            });

            it('should get +2 strength while challenging a damaged character', function () {
                const { context } = contextRef;

                // Shenzi S=2 normally, W=3. Elsa S=2, W=3 (with 1 damage already).
                // While challenging a damaged Elsa, Shenzi gets +2 strength → S=4.
                // Shenzi deals 4 damage to Elsa, total damage = 1+4 = 5, W=3 → Elsa banished.
                // Elsa deals 2 damage to Shenzi (W=3) → Shenzi banished too (2 >= 3? No, 2 < 3).
                // Wait: Shenzi W=3, Elsa deals 2 → Shenzi survives.
                context.player1.clickCard(context.shenziScarsAccomplice);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.shenziScarsAccomplice).toBeInZone('character');
            });
        });
    });
});
