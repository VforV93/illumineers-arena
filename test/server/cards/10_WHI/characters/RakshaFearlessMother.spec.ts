describe('Raksha Fearless Mother', function() {
    integration(function(contextRef) {
        describe('Raksha Fearless Mother\'s ability [ON PATROL] Once during your turn, you may move this character to a location for 1 less ink.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['raksha_fearless mother'],
                        location: ['the bitterwood_underground forest', 'the great illuminary_abandoned laboratory'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should reduce the move cost by 1 once per turn', function () {
                const { context } = contextRef;

                expect(context.player1.exertedInkCount).toBe(0);

                context.player1.clickCard(context.rakshaFearlessMother);
                expect(context.player1).toHaveEnabledPromptButton('Move to Location');
                context.player1.clickPrompt('Move to Location');

                expect(context.player1).toBeAbleToSelectExactly([
                    context.theBitterwoodUndergroundForest,
                    context.theGreatIlluminaryAbandonedLaboratory
                ]);
                context.player1.clickCard(context.theBitterwoodUndergroundForest);
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.rakshaFearlessMother.isInLocation(context.theBitterwoodUndergroundForest)).toBeTrue();
                expect(context.player1.exertedInkCount).toBe(1);
            });

            it('should let you decline the discount and pay full cost', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.rakshaFearlessMother);
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.theBitterwoodUndergroundForest);
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Pass');

                expect(context.rakshaFearlessMother.isInLocation(context.theBitterwoodUndergroundForest)).toBeTrue();
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });

        describe('[ON PATROL] with ink that only covers discounted move cost', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['raksha_fearless mother'],
                        location: ['the bitterwood_underground forest', 'the great illuminary_abandoned laboratory'],
                        inkwell: 1
                    },
                    player2: {}
                });
            });

            it('should complete move when only the discounted cost is affordable (evaluate pass must not assume full cost)', function () {
                const { context } = contextRef;

                expect(context.player1.player.readyInksCount).toBe(1);

                context.player1.clickCard(context.rakshaFearlessMother);
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.theBitterwoodUndergroundForest);
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.rakshaFearlessMother.isInLocation(context.theBitterwoodUndergroundForest)).toBeTrue();
                expect(context.player1.exertedInkCount).toBe(1);
                expect(context.player1.player.readyInksCount).toBe(0);
            });
        });
    });
});
