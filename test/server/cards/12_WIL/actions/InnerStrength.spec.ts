describe('Inner Strength', function () {
    integration(function (contextRef) {
        describe('chosen character gets +1 strength this turn and draw a card', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['inner strength'],
                        character: ['elsa_snow queen'],
                        deck: ['pete_games referee'],
                        inkwell: 2
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should give +1 strength to chosen friendly character and draw a card', function () {
                const { context } = contextRef;

                const baseStrength = context.elsaSnowQueen.getStrength();
                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.innerStrength);
                context.player1.clickPrompt('Play Inner Strength');

                // Should show modal choices
                expect(context.player1).toHaveExactPromptButtons([
                    'Draw a card',
                    'Chosen character gets +1 <STRENGTH> this turn'
                ]);

                // Pick draw first
                context.player1.clickPrompt('Draw a card');

                // Then pick the strength effect
                expect(context.player1).toHaveExactPromptButtons([
                    'Chosen character gets +1 <STRENGTH> this turn'
                ]);
                context.player1.clickPrompt('Chosen character gets +1 <STRENGTH> this turn');

                // Select Elsa as target
                context.player1.clickCard(context.elsaSnowQueen);

                // +1 S this turn
                expect(context.elsaSnowQueen.getStrength()).toBe(baseStrength + 1);
                // Drew 1 card (-1 for playing Inner Strength + 1 drawn = net 0 but card is in discard)
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1);
                expect(context.innerStrength).toBeInZone('discard');
            });

            it('should give +1 strength to chosen opposing character', function () {
                const { context } = contextRef;

                const baseStrength = context.docBoldKnight.getStrength();

                context.player1.clickCard(context.innerStrength);
                context.player1.clickPrompt('Play Inner Strength');

                // Pick draw first
                context.player1.clickPrompt('Draw a card');
                context.player1.clickPrompt('Chosen character gets +1 <STRENGTH> this turn');

                // Select opposing Doc as target
                context.player1.clickCard(context.docBoldKnight);

                expect(context.docBoldKnight.getStrength()).toBe(baseStrength + 1);
            });

            it('should not carry +1 strength to next turn', function () {
                const { context } = contextRef;

                const baseStrength = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.innerStrength);
                context.player1.clickPrompt('Play Inner Strength');

                // Pick draw first, then strength effect
                context.player1.clickPrompt('Draw a card');
                context.player1.clickPrompt('Chosen character gets +1 <STRENGTH> this turn');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.getStrength()).toBe(baseStrength + 1);

                // Advance to next turn
                context.player1.passAction();
                context.player2.passAction();

                // Strength buff expires
                expect(context.elsaSnowQueen.getStrength()).toBe(baseStrength);
            });
        });
    });
});
