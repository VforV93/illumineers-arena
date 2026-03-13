describe('Fairy Godmother\'s Wand', function() {
    integration(function(contextRef) {
        describe('Fairy Godmother\'s Wand\'s ability [ONLY TILL MIDNIGHT] During your turn, whenever you put a card into your inkwell, chosen Princess character of yours gains Ward until start of your next turn.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['fairy godmother\'s wand'],
                        character: [
                            'aurora_holding court',  // Princess character
                            'captain hook_forceful duelist' // Non-princess character
                        ],
                        hand: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should grant Ward to a chosen Princess character when you ink a card during your turn', function () {
                const { context } = contextRef;

                expect(context.auroraHoldingCourt.hasSomeKeyword('ward')).toBeFalse();

                // Ink a card
                context.player1.clickCard('elsa_snow queen');
                context.player1.clickPrompt('Ink');

                // Fairy Godmother's Wand should trigger
                // Only Aurora (Princess) should be selectable
                expect(context.player1).toBeAbleToSelectExactly([context.auroraHoldingCourt]);
                expect(context.player1).toBeAbleToSelectNoneOf([context.captainHookForcefulDuelist]);
                context.player1.clickCard(context.auroraHoldingCourt);

                // Aurora should have Ward
                expect(context.auroraHoldingCourt.hasSomeKeyword('ward')).toBeTrue();

                // Ward should expire on start of player 1's next turn
                context.player1.passAction();
                context.player2.passAction();
                expect(context.auroraHoldingCourt.hasSomeKeyword('ward')).toBeFalse();
            });
        });

        describe('Fairy Godmother\'s Wand - inking during opponent\'s turn should not trigger', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['fairy godmother\'s wand'],
                        character: ['aurora_holding court'],
                        inkwell: 5
                    },
                    player2: {
                        hand: ['elsa_snow queen'],
                        inkwell: 3
                    }
                });
            });

            it('should not trigger when opponent inks a card', function () {
                const { context } = contextRef;

                expect(context.auroraHoldingCourt.hasSomeKeyword('ward')).toBeFalse();

                context.player1.passAction();

                // Opponent inks a card
                context.player2.clickCard('elsa_snow queen');
                context.player2.clickPrompt('Ink');

                // Wand should not trigger (opponent's turn)
                expect(context.auroraHoldingCourt.hasSomeKeyword('ward')).toBeFalse();
            });
        });
    });
});
