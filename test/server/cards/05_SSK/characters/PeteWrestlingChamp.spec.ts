describe('Pete Wrestling Champ', function () {
    integration(function (contextRef) {
        describe('[RE-PETE] <EXERT> — Reveal the top card of your deck. If it\'s a character card named Pete, you may play it for free.', function () {
            describe('when a Pete character is on top of the deck', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['pete_wrestling champ'],
                            deck: ['pete_born to cheat', 'elsa_snow queen'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should offer to play the Pete character for free', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.peteWrestlingChamp);
                    context.player1.clickPrompt('[RE-PETE] <EXERT> — Reveal the top card of your deck. If it\'s a character card named Pete, you may play it for free.');

                    // Triggered: reveal top card (Pete), then optional to play for free
                    context.player1.clickPrompt('Trigger');

                    expect(context.peteBornToCheat).toBeInZone('character');
                    expect(context.peteWrestlingChamp.exerted).toBe(true);
                });

                it('should allow passing on the optional play', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.peteWrestlingChamp);
                    context.player1.clickPrompt('[RE-PETE] <EXERT> — Reveal the top card of your deck. If it\'s a character card named Pete, you may play it for free.');

                    context.player1.clickPrompt('Pass');

                    expect(context.peteBornToCheat).toBeInZone('deck');
                    expect(context.peteWrestlingChamp.exerted).toBe(true);
                });
            });

            describe('when a non-Pete card is on top of the deck', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['pete_wrestling champ'],
                            deck: ['doc_bold knight', 'elsa_snow queen'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should not offer to play the card when the top card is not a Pete', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.peteWrestlingChamp);
                    context.player1.clickPrompt('[RE-PETE] <EXERT> — Reveal the top card of your deck. If it\'s a character card named Pete, you may play it for free.');

                    // No optional prompt — the top card is not a Pete character
                    expect(context.docBoldKnight).toBeInZone('deck');
                    expect(context.peteWrestlingChamp.exerted).toBe(true);
                });
            });
        });
    });
});
