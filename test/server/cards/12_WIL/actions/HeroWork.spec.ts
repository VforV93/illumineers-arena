describe('Hero Work', function () {
    integration(function (contextRef) {
        // =====================================================================
        // All characters get +1 strength this turn
        // =====================================================================
        describe('+1 strength to all characters this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hero work'],
                        character: ['doc_bold knight'],
                        inkwell: 5,
                    },
                    player2: {},
                });
            });

            it('should grant all player characters +1 strength this turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.docBoldKnight.getStrength();

                context.player1.clickCard(context.heroWork);
                context.player1.clickPrompt('Play Hero Work');

                expect(context.docBoldKnight.getStrength()).toBe(strengthBefore + 1);
                expect(context.heroWork).toBeInZone('discard');
            });

            it('should expire the +1 strength at the start of the next turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.docBoldKnight.getStrength();

                context.player1.clickCard(context.heroWork);
                context.player1.clickPrompt('Play Hero Work');

                expect(context.docBoldKnight.getStrength()).toBe(strengthBefore + 1);

                context.player1.passAction();
                context.player2.passAction();

                // Start of player1's next turn — +1 strength expires
                expect(context.docBoldKnight.getStrength()).toBe(strengthBefore);
            });
        });

        // =====================================================================
        // Hero characters gain lore-steal triggered ability this turn
        // =====================================================================
        describe('Hero characters gain lore-steal on challenge this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hero work'],
                        // Mr. Incredible Super Strong is a Super/Hero character (cost 5)
                        character: ['mr. incredible_super strong'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 10,
                        lore: 0,
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }],
                        lore: 3,
                    },
                });
            });

            it('should steal 1 lore from each opponent when a Hero challenges', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.heroWork);
                context.player1.clickPrompt('Play Hero Work');

                // Mr. Incredible is a Super character — he gains the lore-steal trigger
                context.player1.clickCard(context.mrIncredibleSuperStrong);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Both Let's Do This! (draw) and the HeroWork lore-steal trigger simultaneously
                // Player must choose which to resolve first
                context.player1.clickPrompt('Whenever this character challenges another character, each opponent loses 1 lore and you gain 1 lore.');
                // Let's Do This! auto-resolves (draws a card)

                expect(context.player2.lore).toBe(2);
                expect(context.player1.lore).toBe(1);
            });
        });
    });
});
