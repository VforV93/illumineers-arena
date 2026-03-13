describe('Beast Aggressive Lord', function() {
    integration(function(contextRef) {
        describe('Beast Aggressive Lord\'s ability [THAT\'S MINE] Whenever he challenges another character, if there\'s a card under this character, each opponent loses 1 lore and you gain 1 lore.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // beast_aggressive lord has Boost 2
                        character: ['beast_aggressive lord'],
                        deck: ['doc_bold knight', 'basil_practiced detective'],
                        lore: 3,
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen'],
                        lore: 3
                    }
                });
            });

            it('should gain 1 lore and opponent loses 1 lore when challenging with a card under Beast', function () {
                const { context } = contextRef;

                // Use Boost to put a card under Beast first (this exerts Beast)
                context.player1.clickCard(context.beastAggressiveLord);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                expect(context.beastAggressiveLord.hasCardUnder()).toBeTrue();
                expect(context.player1.lore).toBe(3);
                expect(context.player2.lore).toBe(3);

                // Pass to player2's turn
                context.player1.passAction();

                // Elsa quests to become exerted
                context.player2.clickCard(context.elsaSnowQueen);
                context.player2.clickPrompt('Quest');
                context.player2.passAction();

                // Beast is now ready, challenge Elsa (who is now exerted)
                context.player1.clickCard(context.beastAggressiveLord);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa quested first, so Beast's trigger brings player2 from 4 back down to 3.
                expect(context.player1.lore).toBe(4);
                expect(context.player2.lore).toBe(3);
            });
        });

        describe('Beast Aggressive Lord\'s ability [THAT\'S MINE] - no card under Beast', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['beast_aggressive lord'],
                        lore: 3,
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }],
                        lore: 3
                    }
                });
            });

            it('should not change lore when Beast has no card under him', function () {
                const { context } = contextRef;

                expect(context.beastAggressiveLord.hasCardUnder()).toBeFalse();
                expect(context.player1.lore).toBe(3);
                expect(context.player2.lore).toBe(3);

                context.player1.clickCard(context.beastAggressiveLord);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Lore should not change from the ability
                expect(context.player1.lore).toBe(3);
                expect(context.player2.lore).toBe(3);
            });
        });
    });
});
