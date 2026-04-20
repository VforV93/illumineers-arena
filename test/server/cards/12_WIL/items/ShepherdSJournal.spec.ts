describe('Shepherd\'s Journal', function () {
    integration(function (contextRef) {
        describe('[Margin Notes] - scry 1 on play: put on top', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['shepherd\'s journal'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should allow looking at top card and putting it back on top', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.shepherdsJournal);
                context.player1.clickPrompt('Play Shepherd\'s Journal');

                // Optional: look at top card?
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Elsa is top card — choose to put on top (per-card button)
                context.player1.clickPerCardButton('Put on top');

                // Elsa stays on top of deck
                expect(context.elsaSnowQueen).toBeInZone('deck');
                expect(context.player1.deck.length).toBe(initialDeckSize);
            });

            it('should allow discarding the top card', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.shepherdsJournal);
                context.player1.clickPrompt('Play Shepherd\'s Journal');

                context.player1.clickPrompt('Trigger');

                // Elsa is top card — choose to discard (per-card button)
                context.player1.clickPerCardButton('Put in discard');

                expect(context.elsaSnowQueen).toBeInZone('discard');
            });

            it('should allow skipping the look entirely', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.shepherdsJournal);
                context.player1.clickPrompt('Play Shepherd\'s Journal');

                context.player1.clickPrompt('Pass');

                expect(context.player1.deck.length).toBe(initialDeckSize);
            });
        });

        describe('[Key to the Puzzle] - 1 ink + banish to return an item from discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['shepherd\'s journal'],
                        discard: ['plunger crossbow'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should return another item from discard to hand when banished', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.shepherdsJournal);
                context.player1.clickPrompt('[Key to the Puzzle] 1 <INK_COST>, Banish this item — Return another item card from your discard to your hand.');

                // Select Plunger Crossbow from discard
                expect(context.player1).toBeAbleToSelectExactly([context.plungerCrossbow]);
                context.player1.clickCard(context.plungerCrossbow);

                expect(context.shepherdsJournal).toBeInZone('discard');
                expect(context.plungerCrossbow).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
                expect(context.player1.exertedInkCount).toBe(1);
            });
        });
    });
});
