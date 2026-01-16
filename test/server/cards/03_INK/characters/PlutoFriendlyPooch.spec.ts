describe('Pluto Friendly Pooch', function() {
    integration(function(contextRef) {
        describe('Pluto Friendly Pooch\'s ability [GOOD DOG] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.', function() {
            describe('when Pluto\'s ability exists', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['pluto_friendly pooch'],
                            hand: ['basil_practiced detective'] // 2 cost character
                        }
                    });
                });

                it('should have an exert ability', function () {
                    const { context } = contextRef;

                    // Activate Pluto's ability
                    context.player1.clickCard(context.plutoFriendlyPooch);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        '[GOOD DOG] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('[GOOD DOG] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                    expect(context.plutoFriendlyPooch.exerted).toBe(true);
                });
            });

            describe('when Pluto\'s ability is activated and then a character is played', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['pluto_friendly pooch'],
                            hand: ['basil_practiced detective'] // 1 cost character
                        }
                    });
                });

                it('should reduce the cost of the character by 1', function () {
                    const { context } = contextRef;

                    // Activate Pluto's ability
                    context.player1.clickCard(context.plutoFriendlyPooch);
                    context.player1.clickPrompt('[GOOD DOG] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                    // Play Basil, should cost 0 instead of 1 (reduced to 0)
                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Play Basil');

                    // Should have paid 0 ink (1 - 1 discount = 0)
                    expect(context.player1.exertedInkCount).toBe(0);
                    expect(context.basilPracticedDetective).toBeInZone('character');
                });
            });

            describe('when Pluto is not activated', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['pluto_friendly pooch'],
                            hand: ['basil_practiced detective'] // 1 cost character
                        }
                    });
                });

                it('should not reduce cost if ability is not used', function () {
                    const { context } = contextRef;

                    // Play Basil without activating Pluto's ability
                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Play Basil');

                    // Should have paid 1 ink (no discount)
                    expect(context.player1.exertedInkCount).toBe(1);
                    expect(context.basilPracticedDetective).toBeInZone('character');
                });
            });
        });

        describe('Pluto in combination with other cost reduction cards', function() {
            describe('when Pluto and Aurora both activate', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['pluto_friendly pooch', 'aurora_holding court'],
                            hand: ['cinderella_stouthearted'] // 7 cost, Princess
                        }
                    });
                });

                it('should stack both discounts for a Princess', function () {
                    const { context } = contextRef;

                    // Activate Pluto's ability
                    context.player1.clickCard(context.plutoFriendlyPooch);
                    context.player1.clickPrompt('[GOOD DOG] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                    // Quest with Aurora
                    context.player1.clickCard(context.auroraHoldingCourt);
                    context.player1.clickPrompt('Quest');

                    // Play Cinderella, should cost 5 (7 - 1 from Pluto - 1 from Aurora)
                    context.player1.clickCard(context.cinderellaStouthearted);
                    context.player1.clickPrompt('Play Cinderella');

                    // Should have paid 5 ink (7 - 2 discount)
                    expect(context.player1.exertedInkCount).toBe(5);
                    expect(context.cinderellaStouthearted).toBeInZone('character');
                });
            });
        });
    });
});
