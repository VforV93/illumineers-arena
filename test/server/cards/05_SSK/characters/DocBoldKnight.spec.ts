describe('Doc Bold Knight', function () {
    integration(function (contextRef) {
        describe('[DRASTIC MEASURES] When you play this character, you may discard your hand to draw 2 cards.', function () {
            describe('when accepting the ability', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['doc_bold knight', 'elsa_snow queen', 'yzma_scary beyond all reason'],
                            deck: ['basil_practiced detective', 'banzai_taunting hyena', 'bruni_fire salamander'],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should discard the hand and draw 2 cards', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.docBoldKnight);
                    context.player1.clickPrompt('Play Doc');

                    // Optional ability prompt
                    expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                    context.player1.clickPrompt('Trigger');

                    // The 2 hand cards were discarded, then 2 new cards drawn
                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.yzmaScaryBeyondAllReason).toBeInZone('discard');
                    expect(context.player1.hand.length).toBe(2);
                    expect(context.docBoldKnight).toBeInZone('character');
                });
            });

            describe('when passing the ability', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['doc_bold knight', 'elsa_snow queen'],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should not discard when passing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.docBoldKnight);
                    context.player1.clickPrompt('Play Doc');

                    expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                    context.player1.clickPrompt('Pass');

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    expect(context.player1.hand.length).toBe(1);
                });
            });

            describe('when hand is empty', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['doc_bold knight'],
                            deck: ['elsa_snow queen', 'yzma_scary beyond all reason'],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should still allow drawing 2 cards even with empty hand', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.docBoldKnight);
                    context.player1.clickPrompt('Play Doc');

                    expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                    context.player1.clickPrompt('Trigger');

                    // Hand was empty, drew 2
                    expect(context.player1.hand.length).toBe(2);
                });
            });
        });
    });
});
