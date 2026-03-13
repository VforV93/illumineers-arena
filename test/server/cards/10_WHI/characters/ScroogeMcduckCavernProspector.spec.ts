describe('Scrooge McDuck - Cavern Prospector', function() {
    integration(function(contextRef) {
        describe('Scrooge McDuck [SPECULATION] Whenever you play a character or location with Boost, you may put the top card of your deck facedown under them.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['scrooge mcduck_cavern prospector'],
                        hand: ['gaston_frightful bully'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should offer to put the top card of deck under a character with Boost when played', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                // Play Gaston (has Boost keyword)
                context.player1.clickCard(context.gastonFrightfulBully);
                context.player1.clickPrompt('Play Gaston');

                // SPECULATION should trigger - offer to put top card under Gaston
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Gaston should now have a card under him
                expect(context.gastonFrightfulBully.hasCardUnder()).toBeTrue();
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);
            });

            it('should allow declining to put a card under the Boost character', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.gastonFrightfulBully);
                context.player1.clickPrompt('Play Gaston');

                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Pass');

                // No card should be under Gaston
                expect(context.gastonFrightfulBully.hasCardUnder()).toBeFalse();
                expect(context.player1.deck.length).toBe(initialDeckSize);
            });
        });

        describe('Scrooge McDuck [SPECULATION] - does not trigger for non-Boost characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['scrooge mcduck_cavern prospector'],
                        hand: ['elsa_snow queen'],
                        deck: ['doc_bold knight'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should not trigger when a character without Boost is played', function () {
                const { context } = contextRef;

                // Play Elsa (no Boost keyword)
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                // SPECULATION should not trigger - no prompt for putting a card under Elsa
                expect(context.elsaSnowQueen).toBeInZone('character');
                expect(context.elsaSnowQueen.hasCardUnder()).toBeFalse();
            });
        });
    });
});
