describe('Four Dozen Eggs', function () {
    integration(function (contextRef) {
        describe('[Your characters gain Resist +2 until the start of your next turn]', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['four dozen eggs'],
                        // Elsa W:3, exerted so Yzma can challenge; with Resist +2: 4 damage → 2 → survives
                        character: [{ card: 'elsa_snow queen', exerted: true }],
                        inkwell: 5
                    },
                    player2: {
                        // Yzma S:4 — 4 damage - 2 Resist = 2 damage to Elsa
                        character: ['yzma_scary beyond all reason']
                    }
                });
            });

            it('should grant Resist +2 to all player1 characters reducing incoming damage', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.fourDozenEggs);
                context.player1.clickPrompt('Play Four Dozen Eggs');

                // Elsa now has Resist +2
                expect(context.elsaSnowQueen.hasSomeKeyword('resist')).toBeTrue();

                context.player1.passAction();

                context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.elsaSnowQueen);

                // Yzma S:4 - Resist 2 = 2 damage; Elsa W:3 → survives with 2 damage
                expect(context.elsaSnowQueen.damage).toBe(2);
                expect(context.elsaSnowQueen).toBeInZone('character');
            });

            it('should remove Resist +2 at start of player1 next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.fourDozenEggs);
                context.player1.clickPrompt('Play Four Dozen Eggs');

                expect(context.elsaSnowQueen.hasSomeKeyword('resist')).toBeTrue();

                context.player1.passAction();
                context.player2.passAction();

                // Start of player1's next turn (after player2 passes) — Resist expires
                expect(context.elsaSnowQueen.hasSomeKeyword('resist')).toBeFalse();
            });
        });
    });
});
