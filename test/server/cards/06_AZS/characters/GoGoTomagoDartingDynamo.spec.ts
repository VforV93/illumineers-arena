describe('Go Go Tomago Darting Dynamo', function() {
    integration(function(contextRef) {
        describe('Go Go Tomago Darting Dynamo\'s ability [STOP WHINING, WOMAN UP] When you play this character, you may pay 2 to gain lore equal to the damage on chosen opposing character.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['go go tomago_darting dynamo'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{
                            card: 'pete_games referee',
                            damage: 2
                        }]
                    }
                });
            });

            it('should allow paying 2 to gain lore equal to the target\'s damage', function () {
                const { context } = contextRef;
                const startingLore = context.player1.lore;

                context.player1.clickCard(context.goGoTomagoDartingDynamo);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Go Go Tomago',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Go Go Tomago');
                expect(context.player1.exertedInkCount).toBe(2);

                expect(context.player1).toBeAbleToSelectExactly([context.peteGamesReferee]);
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.player1.exertedInkCount).toBe(4);

                expect(context.goGoTomagoDartingDynamo).toBeInZone('character');
                expect(context.player1.lore).toBe(startingLore + context.peteGamesReferee.damage);
            });

            it('should let you decline the optional ability', function () {
                const { context } = contextRef;
                const startingLore = context.player1.lore;

                context.player1.clickCard(context.goGoTomagoDartingDynamo);
                context.player1.clickPrompt('Play Go Go Tomago');
                expect(context.player1.exertedInkCount).toBe(2);

                context.player1.clickPrompt('Pass');
                expect(context.player1.exertedInkCount).toBe(2);

                expect(context.goGoTomagoDartingDynamo).toBeInZone('character');
                expect(context.player1.lore).toBe(startingLore);
            });
        });
    });
});
