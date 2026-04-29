describe('Hamm Piggy Bank', function () {
    integration(function (contextRef) {
        describe('[Loose Change] - reduces cost of next character by 1', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['hamm_piggy bank'],
                        // elsa costs 3; after Loose Change, costs 2
                        hand: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should allow the next character to be played for 1 less ink', function () {
                const { context } = contextRef;

                // Use Hamm's ability — exert him
                context.player1.clickCard(context.hammPiggyBank);
                context.player1.clickPrompt('[Loose Change] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                // Hamm is now exerted
                expect(context.hammPiggyBank.exerted).toBeTrue();

                // Play Elsa (normally costs 3, now costs 2)
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                expect(context.elsaSnowQueen).toBeInZone('character');
                // 2 ink exerted for Elsa (3 - 1 discount)
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });

        describe('[Loose Change] - discount only applies once per turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['hamm_piggy bank'],
                        hand: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should only discount the first character played after using the ability', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.hammPiggyBank);
                context.player1.clickPrompt('[Loose Change] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                // Play Elsa for 2 (discounted from 3)
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                // Play Doc (cost 2, no more discount) — should cost 2 normally
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');

                // Elsa (2 ink) + Doc (2 ink) = 4 total exerted
                expect(context.player1.exertedInkCount).toBe(4);
            });
        });
    });
});
