describe('What Did You Call Me?', function () {
    integration(function (contextRef) {
        describe('[WHAT DID YOU CALL ME?] chosen damaged character gets +3 this turn', function () {
            describe('when targeting a damaged character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['what did you call me?'],
                            character: [{ card: 'elsa_snow queen', damage: 1 }],
                            inkwell: 1
                        },
                        player2: {
                            character: [{ card: 'pete_games referee', damage: 2 }]
                        }
                    });
                });

                it('should give a damaged character +3 strength this turn', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.whatDidYouCallMe);
                    context.player1.clickPrompt('Play What Did You Call Me?');
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore + 3);
                    expect(context.whatDidYouCallMe).toBeInZone('discard');
                });

                it('should only target damaged characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.whatDidYouCallMe);
                    context.player1.clickPrompt('Play What Did You Call Me?');

                    expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.peteGamesReferee]);
                });

                it('should restore strength at end of turn', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.whatDidYouCallMe);
                    context.player1.clickPrompt('Play What Did You Call Me?');
                    context.player1.clickCard(context.elsaSnowQueen);

                    context.player1.passAction();

                    expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore);
                });
            });

            describe('when no damaged characters exist', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['what did you call me?'],
                            inkwell: 1
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should have no valid targets', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.whatDidYouCallMe);
                    context.player1.clickPrompt('Play What Did You Call Me?');

                    expect(context.player1).toBeAbleToSelectExactly([]);
                });
            });
        });
    });
});
