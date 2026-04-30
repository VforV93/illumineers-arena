describe('Cogsworth Illuminary Watchman', function () {
    integration(function (contextRef) {
        describe('[TIME TO MOVE IT!] When you play this character, chosen character gains Rush this turn.', function () {
            describe('when giving Rush to a wet character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['cogsworth_illuminary watchman', 'basil_practiced detective'],
                            inkwell: 5
                        },
                        player2: {
                            character: [{ card: 'elsa_snow queen', exerted: true }]
                        }
                    });
                });

                it('should allow a just-played character to challenge immediately', function () {
                    const { context } = contextRef;

                    // Play Basil — he enters wet
                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Play Basil');

                    // Basil is wet, cannot challenge yet without Rush
                    // Play Cogsworth → targets Basil → grants Rush
                    context.player1.clickCard(context.cogsworthIlluminaryWatchman);
                    context.player1.clickPrompt('Play Cogsworth');

                    // Cogsworth prompts for target character
                    expect(context.player1).toBeAbleToSelect(context.basilPracticedDetective);
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Basil now has Rush — can immediately challenge
                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Challenge');
                    context.player1.clickCard(context.elsaSnowQueen);

                    // Challenge resolved
                    expect(context.cogsworthIlluminaryWatchman).toBeInZone('character');
                });
            });

            describe('when giving Rush to an existing character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['cogsworth_illuminary watchman'],
                            character: ['elsa_snow queen'],
                            inkwell: 5
                        },
                        player2: {
                            character: ['yzma_scary beyond all reason']
                        }
                    });
                });

                it('should be able to target an existing character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.cogsworthIlluminaryWatchman);
                    context.player1.clickPrompt('Play Cogsworth');

                    expect(context.player1).toBeAbleToSelect(context.elsaSnowQueen);
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.cogsworthIlluminaryWatchman).toBeInZone('character');
                });
            });
        });
    });
});
