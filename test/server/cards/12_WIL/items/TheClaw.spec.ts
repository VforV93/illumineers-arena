describe('The Claw', function () {
    integration(function (contextRef) {
        describe('[The Claw Chooses] - returns opposing character to hand after paying costs', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['the claw'],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should return an opposing character to hand after exerting, paying 2 ink, and banishing a character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theClaw);
                context.player1.clickPrompt('[The Claw Chooses] <EXERT>, 2 <INK_COST>, Banish one of your characters — Return chosen opposing character to their player\'s hand.');

                // Targets are resolved first (effect target): select the opposing character to return
                context.player1.clickCard(context.peteGamesReferee);

                // Then costs are paid: select which of your characters to banish
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.theClaw.exerted).toBeTrue();
                expect(context.player1.exertedInkCount).toBe(2);
                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.peteGamesReferee).toBeInZone('hand');
            });
        });

        describe('[The Claw Chooses] - cannot be used when already exerted', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: [{ card: 'the claw', exerted: true }],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not show the ability when The Claw is already exerted', function () {
                const { context } = contextRef;

                // Exerted item has no available activated abilities — not selectable
                expect(context.player1.currentActionTargets).not.toContain(context.theClaw);
            });
        });

        describe('[The Claw Chooses] - cannot be used without enough ink', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['the claw'],
                        character: ['elsa_snow queen'],
                        inkwell: 1
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not show the ability when insufficient ink is available', function () {
                const { context } = contextRef;

                // Insufficient ink (1 available, need 2) — ability not available, item not selectable
                expect(context.player1.currentActionTargets).not.toContain(context.theClaw);
            });
        });
    });
});
