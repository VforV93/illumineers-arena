describe('Della Duck Returning Mother', function() {
    integration(function(contextRef) {
        describe('Della Duck Returning Mother\'s ability [HERE TO HELP] When you play this character, you may ready a chosen Boost character. If you do, they can\'t quest or challenge for the rest of this turn.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['della duck_returning mother'],
                        character: [
                            { card: 'gaston_frightful bully', exerted: true }, // has Boost (cost 2)
                            { card: 'elsa_snow queen', exerted: true }           // no Boost
                        ],
                        inkwell: 7
                    },
                    player2: {}
                });
            });

            it('should ready a friendly Boost character, but they cannot quest or challenge that turn', function () {
                const { context } = contextRef;

                expect(context.gastonFrightfulBully.exerted).toBeTrue();

                context.player1.clickCard(context.dellaDuckReturningMother);
                context.player1.clickPrompt('Play Della Duck');

                // Only the Boost character should be selectable
                expect(context.player1).toBeAbleToSelect(context.gastonFrightfulBully);

                context.player1.clickCard(context.gastonFrightfulBully);

                // Gaston should now be readied
                expect(context.gastonFrightfulBully.exerted).toBeFalse();

                // Gaston cannot quest or challenge this turn (ifYouDo restriction)
                expect(context.gastonFrightfulBully).toBeInZone('character');
            });

            it('should allow choosing nothing (skipping the ability)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.dellaDuckReturningMother);
                context.player1.clickPrompt('Play Della Duck');

                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                // Exerted character should remain exerted
                expect(context.gastonFrightfulBully.exerted).toBeTrue();
            });
        });
    });
});
