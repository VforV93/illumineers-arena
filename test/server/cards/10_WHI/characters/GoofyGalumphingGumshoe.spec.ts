describe('Goofy - Galumphing Gumshoe', function() {
    integration(function(contextRef) {
        describe('Goofy [HOT PURSUIT] When you play this character and whenever he quests, each opposing character gets -1 strength until the start of your next turn.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['goofy_galumphing gumshoe'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['elsa_snow queen', 'doc_bold knight']
                    }
                });
            });

            it('should give all opposing characters -1 strength when played', function () {
                const { context } = contextRef;

                const initialElsaStrength = context.elsaSnowQueen.getStrength();
                const initialDocStrength = context.docBoldKnight.getStrength();

                context.player1.clickCard(context.goofyGalumphingGumshoe);
                context.player1.clickPrompt('Play Goofy');

                // Both opposing characters should have -1 strength
                expect(context.elsaSnowQueen.getStrength()).toBe(initialElsaStrength - 1);
                expect(context.docBoldKnight.getStrength()).toBe(initialDocStrength - 1);

                // Bonus expires at start of player1's next turn
                context.player1.passAction();
                context.player2.passAction();

                expect(context.elsaSnowQueen.getStrength()).toBe(initialElsaStrength);
                expect(context.docBoldKnight.getStrength()).toBe(initialDocStrength);
            });
        });

        describe('Goofy [HOT PURSUIT] - quest trigger', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['goofy_galumphing gumshoe'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['elsa_snow queen', 'doc_bold knight']
                    }
                });
            });

            it('should give all opposing characters -1 strength when Goofy quests', function () {
                const { context } = contextRef;

                const initialElsaStrength = context.elsaSnowQueen.getStrength();
                const initialDocStrength = context.docBoldKnight.getStrength();

                context.player1.clickCard(context.goofyGalumphingGumshoe);
                context.player1.clickPrompt('Quest');

                // Both opposing characters should have -1 strength
                expect(context.elsaSnowQueen.getStrength()).toBe(initialElsaStrength - 1);
                expect(context.docBoldKnight.getStrength()).toBe(initialDocStrength - 1);

                // Bonus expires at start of player1's next turn
                context.player1.passAction();
                context.player2.passAction();

                expect(context.elsaSnowQueen.getStrength()).toBe(initialElsaStrength);
                expect(context.docBoldKnight.getStrength()).toBe(initialDocStrength);
            });
        });
    });
});
