describe('Hercules Young Rescuer', function () {
    integration(function (contextRef) {
        describe('[Heroic Sacrifice] - discard hand then return a card from discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hercules_young rescuer', 'elsa_snow queen'],
                        discard: ['pete_games referee'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should discard entire hand and return a card from discard to hand', function () {
                const { context } = contextRef;

                // Hand: Hercules + Elsa = 2 cards
                expect(context.player1.hand.length).toBe(2);
                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.peteGamesReferee).toBeInZone('discard');

                context.player1.clickCard(context.herculesYoungRescuer);
                context.player1.clickPrompt('Play Hercules');

                // Trigger optional
                context.player1.clickPrompt('Trigger');

                // Elsa is discarded (hand is gone except Hercules which is in play)
                expect(context.elsaSnowQueen).toBeInZone('discard');

                // Choose Pete from discard to return to hand
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee).toBeInZone('hand');
                // Pete is now back in hand, Elsa is in discard
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });

        describe('[Heroic Sacrifice] - passing does not discard hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hercules_young rescuer', 'elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not discard hand when ability is passed', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.herculesYoungRescuer);
                context.player1.clickPrompt('Play Hercules');

                context.player1.clickPrompt('Pass');

                // Elsa stays in hand
                expect(context.elsaSnowQueen).toBeInZone('hand');
            });
        });
    });
});
