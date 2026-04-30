describe('Simba Lost Prince', function () {
    integration(function (contextRef) {
        describe('[FACE THE PAST] During your turn, whenever this character banishes another character in a challenge, you may draw a card.', function () {
            describe('when Simba banishes a character in a challenge during your turn', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['simba_lost prince'],
                            deck: ['elsa_snow queen', 'basil_practiced detective']
                        },
                        player2: {
                            character: [{ card: 'grumpy_skeptical knight', exerted: true }]
                        }
                    });
                });

                it('should allow drawing a card when Simba banishes in a challenge', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    // Simba S=2 challenges Grumpy W=1 → Grumpy banished (2 >= 1)
                    context.player1.clickCard(context.simbaLostPrince);
                    context.player1.clickPrompt('Challenge');
                    context.player1.clickCard(context.grumpySkepticalKnight);

                    expect(context.grumpySkepticalKnight).toBeInZone('discard');

                    expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                    context.player1.clickPrompt('Trigger');

                    expect(context.player1.hand.length).toBe(initialHandSize + 1);
                });

                it('should allow passing the draw', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    context.player1.clickCard(context.simbaLostPrince);
                    context.player1.clickPrompt('Challenge');
                    context.player1.clickCard(context.grumpySkepticalKnight);

                    expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                    context.player1.clickPrompt('Pass');

                    expect(context.player1.hand.length).toBe(initialHandSize);
                });
            });

            describe('when Simba does not banish the challenged character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['simba_lost prince']
                        },
                        player2: {
                            character: [{ card: 'yzma_scary beyond all reason', exerted: true }]
                        }
                    });
                });

                it('should not trigger when challenged character survives', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    // Simba S=2 challenges Yzma W=4 → Yzma survives (2 < 4)
                    context.player1.clickCard(context.simbaLostPrince);
                    context.player1.clickPrompt('Challenge');
                    context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                    // No trigger since Yzma was not banished
                    expect(context.player1.hand.length).toBe(initialHandSize);
                });
            });
        });
    });
});
