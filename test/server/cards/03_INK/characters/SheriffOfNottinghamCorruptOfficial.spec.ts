describe('Sheriff of Nottingham Corrupt Official', function () {
    integration(function (contextRef) {
        describe('[TAXES SHOULD HURT] Whenever you discard a card, you may deal 1 damage to chosen opposing character', function () {
            describe('when the controller discards a card as a cost', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                'sheriff of nottingham_corrupt official',
                                'the queen_disguised peddler',
                            ],
                            hand: ['elsa_snow queen'],
                        },
                        player2: {
                            character: ['yzma_scary beyond all reason'],
                        }
                    });
                });

                it('should trigger when a card is discarded as a cost', function () {
                    const { context } = contextRef;

                    expect(context.yzmaScaryBeyondAllReason.damage).toBe(0);

                    // Activate The Queen's ability: exhaust + discard a character from hand
                    context.player1.clickCard(context.theQueenDisguisedPeddler);
                    context.player1.clickPrompt('[A PERFECT DISGUISE] Choose and discard a character card — Gain lore equal to the discarded character\'s lore value.');

                    // Pay cost: discard Elsa from hand
                    context.player1.clickCard(context.elsaSnowQueen);

                    // Sheriff trigger fires: deal 1 damage to chosen opposing character
                    context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                    expect(context.yzmaScaryBeyondAllReason.damage).toBe(1);
                });

                it('should allow skipping the ability', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.theQueenDisguisedPeddler);
                    context.player1.clickPrompt('[A PERFECT DISGUISE] Choose and discard a character card — Gain lore equal to the discarded character\'s lore value.');

                    // Pay cost: discard Elsa from hand
                    context.player1.clickCard(context.elsaSnowQueen);

                    // Sheriff trigger fires: choose nothing to skip
                    context.player1.clickPrompt('Choose nothing');

                    expect(context.yzmaScaryBeyondAllReason.damage).toBe(0);
                });
            });
        });
    });
});
