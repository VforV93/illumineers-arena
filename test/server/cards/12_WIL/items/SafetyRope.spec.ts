describe('Safety Rope', function () {
    integration(function (contextRef) {
        describe('[Grab Hold!] - puts a character from discard on top of deck', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['safety rope'],
                        discard: ['elsa_snow queen'],
                        deck: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should put a character from discard on top of deck', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.safetyRope);
                context.player1.clickPrompt('Play Safety Rope');

                // Choose Elsa from discard
                expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('deck');
                expect(context.safetyRope).toBeInZone('item');
            });

            it('should allow skipping the Grab Hold effect', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.safetyRope);
                context.player1.clickPrompt('Play Safety Rope');

                // Decline targeting (canChooseNoCards)
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.safetyRope).toBeInZone('item');
            });
        });

        describe('[Pack It Up] - at end of your turn, may banish to draw', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['safety rope'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should banish the item and draw a card at end of turn', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.passAction();

                // Pack It Up triggers at end of turn
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.safetyRope).toBeInZone('discard');
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });

            it('should not banish if the optional trigger is declined', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.passAction();

                expect(context.player1).toHaveEnabledPromptButton('Pass');
                context.player1.clickPrompt('Pass');

                expect(context.safetyRope).toBeInZone('item');
                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });
    });
});
