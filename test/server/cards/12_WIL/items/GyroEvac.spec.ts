describe('Gyro-Evac', function () {
    integration(function (contextRef) {
        describe('[Take Her Up] - chosen character gains Evasive until start of next turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['gyro-evac'],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should grant Evasive to a chosen character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.gyroevac);
                context.player1.clickPrompt('[Take Her Up] <EXERT>, 1 <INK_COST> — Chosen character of yours gains Evasive until the start of your next turn.');

                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.hasSomeKeyword('evasive')).toBeTrue();
                expect(context.gyroevac.exerted).toBeTrue();
                expect(context.player1.exertedInkCount).toBe(1);
            });

            it('should Evasive expire at start of player1 next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.gyroevac);
                context.player1.clickPrompt('[Take Her Up] <EXERT>, 1 <INK_COST> — Chosen character of yours gains Evasive until the start of your next turn.');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.hasSomeKeyword('evasive')).toBeTrue();

                context.player1.passAction();
                context.player2.passAction();

                // Start of player1's next turn — Evasive should expire
                expect(context.elsaSnowQueen.hasSomeKeyword('evasive')).toBeFalse();
            });
        });

        describe('[Crash Landing] - both players lose 2 lore', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['gyro-evac'],
                        inkwell: 5,
                        lore: 5
                    },
                    player2: {
                        lore: 5
                    }
                });
            });

            it('should make both players lose 2 lore and banish the item', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.gyroevac);
                context.player1.clickPrompt('[Crash Landing] <EXERT>, Banish this item — Each player loses 2 lore.');

                expect(context.player1.lore).toBe(3);
                expect(context.player2.lore).toBe(3);
                expect(context.gyroevac).toBeInZone('discard');
            });
        });
    });
});
