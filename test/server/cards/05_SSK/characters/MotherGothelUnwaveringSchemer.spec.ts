describe('Mother Gothel Unwavering Schemer', function () {
    integration(function (contextRef) {
        describe('[THE WORLD IS DARK] When you play this character, each opponent chooses one of their characters and returns that card to their hand.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mother gothel_unwavering schemer'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['elsa_snow queen', 'doc_bold knight']
                    }
                });
            });

            it('should force opponent to return a chosen character to their hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.motherGothelUnwaveringSchemer);
                context.player1.clickPrompt('Play Mother Gothel');

                // Opponent chooses which character to return
                expect(context.player2).toBeAbleToSelectExactly([context.elsaSnowQueen, context.docBoldKnight]);
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.docBoldKnight).toBeInZone('character');
                expect(context.motherGothelUnwaveringSchemer).toBeInZone('character');
            });
        });

        describe('[THE WORLD IS DARK] when opponent has no characters in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mother gothel_unwavering schemer'],
                        inkwell: 7
                    },
                    player2: {}
                });
            });

            it('should resolve without any character returned when opponent has none', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.motherGothelUnwaveringSchemer);
                context.player1.clickPrompt('Play Mother Gothel');

                expect(context.motherGothelUnwaveringSchemer).toBeInZone('character');
            });
        });
    });
});
