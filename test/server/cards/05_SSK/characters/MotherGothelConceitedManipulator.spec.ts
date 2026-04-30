describe('Mother Gothel Conceited Manipulator', function () {
    integration(function (contextRef) {
        describe('[MOTHER KNOWS BEST] When you play this character, you may pay 3 to return chosen character to their player\'s hand.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mother gothel_conceited manipulator'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should return chosen character to hand when paying 3', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.motherGothelConceitedManipulator);
                context.player1.clickPrompt('Play Mother Gothel');

                // Trigger the optional effect (pays 3)
                context.player1.clickPrompt('Trigger');

                // Select Elsa to return
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.motherGothelConceitedManipulator).toBeInZone('character');
            });

            it('should allow declining the optional effect', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.motherGothelConceitedManipulator);
                context.player1.clickPrompt('Play Mother Gothel');

                // Decline the optional effect
                context.player1.clickPrompt('Pass');

                expect(context.elsaSnowQueen).toBeInZone('character');
                expect(context.motherGothelConceitedManipulator).toBeInZone('character');
            });
        });
    });
});
