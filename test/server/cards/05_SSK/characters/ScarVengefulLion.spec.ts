describe('Scar Vengeful Lion', function () {
    integration(function (contextRef) {
        describe('[LIFE\'S NOT FAIR, IS IT?] Whenever one of your characters challenges a damaged character, you may draw a card.', function () {
            describe('when challenging a damaged character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['scar_vengeful lion', 'basil_practiced detective']
                        },
                        player2: {
                            character: [{ card: 'elsa_snow queen', exerted: true, damage: 1 }]
                        }
                    });
                });

                it('should offer to draw a card when challenging a damaged character', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Challenge');
                    context.player1.clickCard(context.elsaSnowQueen);

                    // Optional trigger: draw a card
                    expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                    context.player1.clickPrompt('Trigger');

                    expect(context.player1.hand.length).toBe(initialHandSize + 1);
                });
            });

            describe('when challenging an undamaged character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['scar_vengeful lion', 'basil_practiced detective']
                        },
                        player2: {
                            character: [{ card: 'elsa_snow queen', exerted: true }]
                        }
                    });
                });

                it('should not trigger when challenging an undamaged character', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Challenge');
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.player1.hand.length).toBe(initialHandSize);
                });
            });
        });
    });
});
