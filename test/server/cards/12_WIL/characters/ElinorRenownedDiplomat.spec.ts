describe('Elinor Renowned Diplomat', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Coordinated Efforts] — end of turn with 3+ exerted characters
        // =====================================================================
        describe('[Coordinated Efforts] - fires at end of turn with 3+ exerted characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'elinor_renowned diplomat', exerted: true },
                            { card: 'pete_games referee', exerted: true },
                            { card: 'doc_bold knight', exerted: true },
                        ],
                        deck: ['basil_practiced detective'],
                        lore: 0
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should deal 1 damage to chosen opposing character, gain 1 lore, and draw 1 card', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // End player1's turn — trigger fires
                context.player1.passAction();

                // [Coordinated Efforts] fires — select opposing character to deal 1 damage
                expect(context.player1).toBeAbleToSelect(context.elsaSnowQueen);
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa takes 1 damage
                expect(context.elsaSnowQueen.damage).toBe(1);

                // Player1 gains 1 lore and draws 1 card
                expect(context.player1.lore).toBe(1);
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });
        });

        describe('[Coordinated Efforts] - does NOT fire with only 2 exerted characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'elinor_renowned diplomat', exerted: true },
                            { card: 'pete_games referee', exerted: true },
                            'doc_bold knight',
                        ],
                        deck: ['basil_practiced detective'],
                        lore: 0
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should not trigger when fewer than 3 characters are exerted', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // End player1's turn — condition not met (only 2 exerted)
                context.player1.passAction();

                // No damage dealt, no lore gained, no card drawn
                expect(context.elsaSnowQueen.damage).toBe(0);
                expect(context.player1.lore).toBe(0);
                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });
    });
});
