describe('Panic Underworld Imp', function () {
    integration(function (contextRef) {
        describe('[WHAT A MESS] when played, chosen character gets +2 (+4 if named Pain) this turn', function () {
            describe('when targeting a non-Pain character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['panic_underworld imp'],
                            inkwell: 3
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should give non-Pain character +2 strength', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.panicUnderworldImp);
                    context.player1.clickPrompt('Play Panic');
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore + 2);
                    expect(context.panicUnderworldImp).toBeInZone('character');
                });

                it('should restore strength at end of turn', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.panicUnderworldImp);
                    context.player1.clickPrompt('Play Panic');
                    context.player1.clickCard(context.elsaSnowQueen);

                    context.player1.passAction();

                    expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore);
                });
            });

            describe('when targeting a character named Pain', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['panic_underworld imp'],
                            character: ['pain_immortal sidekick'],
                            inkwell: 3
                        },
                        player2: {}
                    });
                });

                it('should give Pain character +4 strength', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.painImmortalSidekick.getStrength();

                    context.player1.clickCard(context.panicUnderworldImp);
                    context.player1.clickPrompt('Play Panic');
                    context.player1.clickCard(context.painImmortalSidekick);

                    expect(context.painImmortalSidekick.getStrength()).toBe(strengthBefore + 4);
                });

                it('should restore Pain\'s strength at end of turn', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.painImmortalSidekick.getStrength();

                    context.player1.clickCard(context.panicUnderworldImp);
                    context.player1.clickPrompt('Play Panic');
                    context.player1.clickCard(context.painImmortalSidekick);

                    context.player1.passAction();

                    expect(context.painImmortalSidekick.getStrength()).toBe(strengthBefore);
                });
            });
        });
    });
});
