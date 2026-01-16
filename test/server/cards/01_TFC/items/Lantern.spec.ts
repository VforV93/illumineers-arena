describe('Lantern', function() {
    integration(function(contextRef) {
        describe('Lantern\'s ability [BIRTHDAY LIGHTS] You pay 1 less for the next character you play this turn.', function() {
            describe('when Lantern is played', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['lantern', 'basil_practiced detective'], // Basil is 1 cost
                            inkwell: 3
                        }
                    });
                });

                it('should be playable and enter play', function () {
                    const { context } = contextRef;

                    // Play Lantern
                    context.player1.clickCard(context.lantern);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Lantern',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Lantern');

                    expect(context.lantern).toBeInZone('item');
                    expect(context.player1.exertedInkCount).toBe(2);
                });
            });

            describe('when Lantern is played and then a character is played', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['lantern', 'elsa_snow queen'], // Elsa is 3 cost
                            inkwell: 4
                        }
                    });
                });

                it('should reduce the cost of the character by 1', function () {
                    const { context } = contextRef;

                    // Play Lantern
                    context.player1.clickCard(context.lantern);
                    context.player1.clickPrompt('Play Lantern');

                    expect(context.lantern).toBeInZone('item');
                    expect(context.player1.exertedInkCount).toBe(2);

                    // Activate Action Ability of Lantern
                    context.player1.clickCard(context.lantern);
                    context.player1.clickPrompt('[BIRTHDAY LIGHTS] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                    // Play Cinderella, should cost 6 instead of 7
                    context.player1.clickCard(context.elsaSnowQueen);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Elsa',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Elsa');

                    // Should have paid 8 total ink (2 for Lantern + 6 for Cinderella with discount)
                    expect(context.player1.exertedInkCount).toBe(4);
                    expect(context.elsaSnowQueen).toBeInZone('character');
                });
            });

            describe('when multiple characters are played after Lantern', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['lantern', 'basil_practiced detective', 'elsa_snow queen'], // Basil 1 cost, Elsa 3 cost
                            inkwell: 6
                        }
                    });
                });

                it('should only discount the first character', function () {
                    const { context } = contextRef;

                    // Play Lantern
                    context.player1.clickCard(context.lantern);
                    context.player1.clickPrompt('Play Lantern');

                    expect(context.player1.exertedInkCount).toBe(2);

                    // Activate Action Ability of Lantern
                    context.player1.clickCard(context.lantern);
                    context.player1.clickPrompt('[BIRTHDAY LIGHTS] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                    // Play Basil first, should cost 0 (1 - 1 discount)
                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Play Basil');

                    expect(context.player1.exertedInkCount).toBe(2); // 2 for Lantern + 0 for Basil
                    expect(context.basilPracticedDetective).toBeInZone('character');

                    // Play Elsa second, should cost full price (3)
                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickPrompt('Play Elsa');

                    expect(context.player1.exertedInkCount).toBe(5); // 2 for Lantern + 0 for Basil + 3 for Elsa
                    expect(context.elsaSnowQueen).toBeInZone('character');
                });
            });
        });

        describe('Lantern in combination with other cost reduction cards', function() {
            describe('when Lantern and Huey both activate', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['huey_reliable leader', 'pluto_friendly pooch'],
                            hand: ['lantern', 'elsa_snow queen', 'fire the cannons!'], // Elsa is 3 cost, Pluto is 4 cost
                            inkwell: 5
                        }
                    });
                });

                it('should stack both discounts', function () {
                    const { context } = contextRef;

                    // Quest with Huey
                    context.player1.clickCard(context.hueyReliableLeader);
                    context.player1.clickPrompt('Quest');

                    // Play Lantern
                    context.player1.clickCard(context.lantern);
                    context.player1.clickPrompt('Play Lantern');

                    expect(context.player1.exertedInkCount).toBe(2);

                    // Activate Action Ability of Lantern
                    context.player1.clickCard(context.lantern);
                    context.player1.clickPrompt('[BIRTHDAY LIGHTS] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                    // Play Elsa, should cost 6 instead of 7
                    context.player1.clickCard(context.elsaSnowQueen);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Elsa',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Elsa');

                    // Should have paid 3 total ink (2 for Lantern + 1 for Elsa with double discount)
                    expect(context.player1.exertedInkCount).toBe(3);
                    expect(context.elsaSnowQueen).toBeInZone('character');
                });

                it('should stack three discounts', function () {
                    const { context } = contextRef;

                    // Quest with Huey
                    context.player1.clickCard(context.hueyReliableLeader);
                    context.player1.clickPrompt('Quest');

                    // Play Lantern
                    context.player1.clickCard(context.lantern);
                    context.player1.clickPrompt('Play Lantern');

                    expect(context.player1.exertedInkCount).toBe(2);

                    // Activate Pluto's ability
                    context.player1.clickCard(context.plutoFriendlyPooch);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        '[GOOD DOG] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('[GOOD DOG] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                    // Activate Action Ability of Lantern
                    context.player1.clickCard(context.lantern);
                    context.player1.clickPrompt('[BIRTHDAY LIGHTS] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                    // Play Elsa, should cost 6 instead of 7
                    context.player1.clickCard(context.elsaSnowQueen);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Elsa',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Elsa');

                    // Should have paid 3 total ink (2 for Lantern + 1 for Elsa with double discount)
                    expect(context.player1.exertedInkCount).toBe(2);
                    expect(context.elsaSnowQueen).toBeInZone('character');
                });

                it('should not reset when a non character is played with bonus active', function () {
                    const { context } = contextRef;

                    // Quest with Huey
                    context.player1.clickCard(context.hueyReliableLeader);
                    context.player1.clickPrompt('Quest');

                    // Play Fire the Cannons!
                    context.player1.clickCard(context.fireTheCannons);
                    context.player1.clickPrompt('Play Fire the Cannons!');

                    context.player1.clickCard(context.plutoFriendlyPooch);
                    expect(context.player1.exertedInkCount).toBe(1);

                    // Play Lantern
                    context.player1.clickCard(context.lantern);
                    context.player1.clickPrompt('Play Lantern');

                    // Activate Action Ability of Lantern
                    context.player1.clickCard(context.lantern);
                    context.player1.clickPrompt('[BIRTHDAY LIGHTS] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                    // Play Elsa, should cost 6 instead of 7
                    context.player1.clickCard(context.elsaSnowQueen);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Elsa',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Elsa');

                    // Should have paid 4 total ink (1 for Fire the Cannons! + 2 for Lantern + 1 for Elsa with double discount)
                    expect(context.player1.exertedInkCount).toBe(4);
                    expect(context.elsaSnowQueen).toBeInZone('character');
                });
            });
        });
    });
});
