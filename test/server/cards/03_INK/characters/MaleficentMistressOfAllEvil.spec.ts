describe('Maleficent Mistress of All Evil', function () {
    integration(function (contextRef) {
        describe('[DARK KNOWLEDGE] Whenever this character quests, you may draw a card', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['maleficent_mistress of all evil'],
                        deck: ['elsa_snow queen', 'doc_bold knight']
                    },
                    player2: {}
                });
            });

            it('should draw a card when triggered after questing', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.maleficentMistressOfAllEvil);
                context.player1.clickPrompt('Quest');

                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(initialHandSize + 1);
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);
            });

            it('should not draw when ability is passed', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.maleficentMistressOfAllEvil);
                context.player1.clickPrompt('Quest');

                context.player1.clickPrompt('Pass');

                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });

        describe('[DIVINATION] During your turn, whenever you draw a card, you may move 1 damage counter from chosen character to chosen opposing character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'maleficent_mistress of all evil',
                            { card: 'elsa_snow queen', damage: 2 }
                        ],
                        deck: ['doc_bold knight', 'basil_practiced detective']
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should move 1 damage counter when drawing a card during your turn', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(2);
                expect(context.peteGamesReferee.damage).toBe(0);

                context.player1.clickCard(context.maleficentMistressOfAllEvil);
                context.player1.clickPrompt('Quest');

                // DARK KNOWLEDGE triggers: draw a card
                context.player1.clickPrompt('Trigger');

                // DIVINATION triggers after drawing: move 1 damage
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Select source: move 1 damage from Elsa
                context.player1.setMoveDamagePromptState(new Map([
                    [context.elsaSnowQueen, 1]
                ]));

                // Select destination: Pete receives the damage
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.elsaSnowQueen.damage).toBe(1);
                expect(context.peteGamesReferee.damage).toBe(1);
            });
        });
    });
});
