describe('Lena Sabrewing Mysterious Duck', function() {
    integration(function(contextRef) {
        describe('Lena Sabrewing Mysterious Duck\'s ability [ARCANE CONNECTION] When you play this character, if you have a character or location in play with a card under them, gain 1 lore.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['lena sabrewing_mysterious duck'],
                        character: ['gaston_frightful bully'],  // has Boost 2
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        lore: 0,
                        inkwell: 6
                    },
                    player2: {}
                });
            });

            it('should gain 1 lore when played if a friendly character has a card under them', function () {
                const { context } = contextRef;

                expect(context.player1.lore).toBe(0);

                // Use Boost to put a card under Gaston first
                context.player1.clickCard(context.gastonFrightfulBully);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                expect(context.gastonFrightfulBully.hasCardUnder()).toBeTrue();

                // Play Lena - she should see the card under Gaston and gain 1 lore
                context.player1.clickCard(context.lenaSabrewingMysteriousDuck);
                context.player1.clickPrompt('Play Lena Sabrewing');

                expect(context.player1.lore).toBe(1);
            });
        });

        describe('Lena Sabrewing Mysterious Duck\'s ability [ARCANE CONNECTION] - no card under any character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['lena sabrewing_mysterious duck'],
                        character: ['elsa_snow queen'],
                        lore: 0,
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not gain lore when no character has a card under them', function () {
                const { context } = contextRef;

                expect(context.player1.lore).toBe(0);

                context.player1.clickCard(context.lenaSabrewingMysteriousDuck);
                context.player1.clickPrompt('Play Lena Sabrewing');

                expect(context.player1.lore).toBe(0);
            });
        });
    });
});
