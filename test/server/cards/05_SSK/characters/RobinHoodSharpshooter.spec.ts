describe('Robin Hood Sharpshooter', function () {
    integration(function (contextRef) {
        describe('[MY GREATEST PERFORMANCE] Whenever this character quests, look at the top 4 cards. You may reveal an action with cost 6 or less and play it for free. Put the rest in your discard.', function () {
            describe('when an action card is in the top 4', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['robin hood_sharpshooter'],
                            deck: [
                                'finders keepers',
                                'doc_bold knight',
                                'basil_practiced detective',
                                'pete_born to cheat'
                            ],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should play the action for free and send remaining cards to discard', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.robinHoodSharpshooter);
                    context.player1.clickPrompt('Quest');

                    // Select finders keepers from the top 4
                    context.player1.clickCardInDisplayCardPrompt(context.findersKeepers);

                    // Finders Keepers: Draw 3 cards (auto-resolves, no targeting needed)

                    expect(context.findersKeepers).toBeInZone('discard');
                    // Remaining 3 cards go to discard
                    expect(context.docBoldKnight).toBeInZone('discard');
                    expect(context.basilPracticedDetective).toBeInZone('discard');
                    expect(context.peteBornToCheat).toBeInZone('discard');
                });
            });

            describe('when no action card is in the top 4', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['robin hood_sharpshooter'],
                            deck: [
                                'elsa_snow queen',
                                'doc_bold knight',
                                'basil_practiced detective',
                                'pete_born to cheat'
                            ],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should send all 4 cards to discard when no action is found', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.robinHoodSharpshooter);
                    context.player1.clickPrompt('Quest');

                    // No valid action cards — take nothing
                    context.player1.clickPrompt('Take nothing');

                    // All 4 go to discard
                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.docBoldKnight).toBeInZone('discard');
                    expect(context.basilPracticedDetective).toBeInZone('discard');
                    expect(context.peteBornToCheat).toBeInZone('discard');
                });
            });
        });
    });
});
