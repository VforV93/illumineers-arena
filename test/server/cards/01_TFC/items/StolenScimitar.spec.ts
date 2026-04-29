describe('Stolen Scimitar', function () {
    integration(function (contextRef) {
        describe('[SLASH] exert to give chosen character +1, or +2 if named Aladdin, this turn', function () {
            describe('when targeting a non-Aladdin character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['stolen scimitar'],
                            character: ['elsa_snow queen']
                        },
                        player2: {}
                    });
                });

                it('should give non-Aladdin character +1 strength', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.stolenScimitar);
                    context.player1.clickPrompt('[SLASH] <EXERT> — Chosen character gets +1 this turn. If a character named Aladdin is chosen, he gets +2 instead.');
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore + 1);
                    expect(context.stolenScimitar.exerted).toBe(true);
                });

                it('should restore strength at end of turn', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.stolenScimitar);
                    context.player1.clickPrompt('[SLASH] <EXERT> — Chosen character gets +1 this turn. If a character named Aladdin is chosen, he gets +2 instead.');
                    context.player1.clickCard(context.elsaSnowQueen);

                    context.player1.passAction();

                    expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore);
                });
            });

            describe('when targeting a character named Aladdin', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['stolen scimitar'],
                            character: ['aladdin_brave rescuer']
                        },
                        player2: {}
                    });
                });

                it('should give Aladdin +2 strength instead', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.aladdinBraveRescuer.getStrength();

                    context.player1.clickCard(context.stolenScimitar);
                    context.player1.clickPrompt('[SLASH] <EXERT> — Chosen character gets +1 this turn. If a character named Aladdin is chosen, he gets +2 instead.');
                    context.player1.clickCard(context.aladdinBraveRescuer);

                    expect(context.aladdinBraveRescuer.getStrength()).toBe(strengthBefore + 2);
                });

                it('should restore Aladdin\'s strength at end of turn', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.aladdinBraveRescuer.getStrength();

                    context.player1.clickCard(context.stolenScimitar);
                    context.player1.clickPrompt('[SLASH] <EXERT> — Chosen character gets +1 this turn. If a character named Aladdin is chosen, he gets +2 instead.');
                    context.player1.clickCard(context.aladdinBraveRescuer);

                    context.player1.passAction();

                    expect(context.aladdinBraveRescuer.getStrength()).toBe(strengthBefore);
                });
            });
        });
    });
});
