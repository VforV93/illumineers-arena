describe('Roller Bob Sid\'s Toy', function () {
    integration(function (contextRef) {
        describe('[Time to Move] - gains Rush when 2 character cards are put on bottom of deck', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['roller bob_sid\'s toy'],
                        discard: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should gain Rush this turn when 2 character cards are put on bottom of deck', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.rollerBobSidsToy);
                context.player1.clickPrompt('Play Roller Bob');

                // Selection shows directly (no Trigger/Pass)
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.docBoldKnight]);
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Done');

                // Both chars moved to bottom of deck — Roller Bob gains Rush
                expect(context.elsaSnowQueen).toBeInZone('deck');
                expect(context.docBoldKnight).toBeInZone('deck');
                expect(context.rollerBobSidsToy.hasSomeKeyword('rush')).toBeTrue();

                // Can challenge immediately with Rush
                context.player1.clickCard(context.rollerBobSidsToy);
                expect(context.player1).toHaveEnabledPromptButton('Challenge');
            });
        });

        describe('[Time to Move] - can skip the effect', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['roller bob_sid\'s toy'],
                        discard: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not gain Rush when skipping the optional effect', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.rollerBobSidsToy);
                context.player1.clickPrompt('Play Roller Bob');

                // Decline via Choose nothing
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                expect(context.rollerBobSidsToy.hasSomeKeyword('rush')).toBeFalse();
            });
        });
    });
});
