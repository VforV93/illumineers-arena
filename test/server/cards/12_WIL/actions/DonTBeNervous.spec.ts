describe('Don\'t Be Nervous', function () {
    integration(function (contextRef) {
        describe('[no Seven Dwarfs] - search deck for Princess, put in hand, no bonus', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['don\'t be nervous'],
                        // rapunzel: Princess character in deck
                        deck: ['rapunzel_letting down her hair', 'elsa_snow queen', 'doc_bold knight'],
                        inkwell: 8
                    },
                    player2: {}
                });
            });

            it('should put the chosen Princess from deck into hand', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.dontBeNervous);
                context.player1.clickPrompt('Play Don\'t Be Nervous');

                // Deck search — select Rapunzel (Princess)
                context.player1.clickCardInDisplayCardPrompt(context.rapunzelLettingDownHerHair);

                expect(context.rapunzelLettingDownHerHair).toBeInZone('hand');
                // Hand: -1 action played, +1 Princess drawn = net 0 change
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1);
                // Deck: -1 (Rapunzel moved to hand)
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);
            });

            it('should not draw extra cards or gain lore when fewer than 2 Seven Dwarfs in play', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialLore = context.player1Object.lore;

                context.player1.clickCard(context.dontBeNervous);
                context.player1.clickPrompt('Play Don\'t Be Nervous');

                context.player1.clickCardInDisplayCardPrompt(context.rapunzelLettingDownHerHair);

                // No extra draw, no lore gain
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1);
                expect(context.player1Object.lore).toBe(initialLore);
            });
        });

        describe('[with 2 Seven Dwarfs] - search for Princess, draw 2 cards, gain 2 lore', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['don\'t be nervous'],
                        deck: ['rapunzel_letting down her hair', 'elsa_snow queen', 'pete_games referee'],
                        // sneezy + doc_taking notes: both are Seven_Dwarfs
                        character: ['sneezy_startlingly loud', 'doc_taking notes'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should draw 2 cards and gain 2 lore when 2 or more Seven Dwarfs are in play', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialLore = context.player1Object.lore;
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.dontBeNervous);
                context.player1.clickPrompt('Play Don\'t Be Nervous');

                // Select Rapunzel (Princess) from deck search
                context.player1.clickCardInDisplayCardPrompt(context.rapunzelLettingDownHerHair);

                // Hand: -1 (action) +1 (Princess) +2 (bonus draw) = net +2
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1 + 2);
                // Deck: -1 (Rapunzel) -2 (bonus draw)
                expect(context.player1.deck.length).toBe(initialDeckSize - 1 - 2);
                // Lore: +2 bonus
                expect(context.player1Object.lore).toBe(initialLore + 2);
            });
        });

        describe('[no Princess in deck] - skip search when no Princess found', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['don\'t be nervous'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],  // no Princess
                        inkwell: 8
                    },
                    player2: {}
                });
            });

            it('should not add any card to hand when no Princess is in deck', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.dontBeNervous);
                context.player1.clickPrompt('Play Don\'t Be Nervous');

                // No Princess card available — can skip or auto-resolves
                context.player1.clickPrompt('Take nothing');

                // Only the action was spent, nothing added to hand
                expect(context.player1.hand.length).toBe(initialHandSize - 1);
            });
        });
    });
});
