describe('Lyle Tiberius Rourke Crystallized Commander', function () {
    integration(function (contextRef) {
        describe('[Plan\'s Changed] - mills 2 then optionally returns action from discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['lyle tiberius rourke_crystallized commander'],
                        // deck has action card that will be milled
                        deck: ['bounce', 'elsa_snow queen', 'doc_bold knight'],
                        inkwell: 6
                    },
                    player2: {}
                });
            });

            it('should mill top 2 cards and return an action from discard to hand', function () {
                const { context } = contextRef;

                const deckSizeBefore = context.player1.deck.length;

                context.player1.clickCard(context.lyleTiberiusRourkeCrystallizedCommander);
                context.player1.clickPrompt('Play Lyle Tiberius Rourke');

                // 2 cards milled
                expect(context.player1.deck.length).toBe(deckSizeBefore - 2);

                // bounce (cost=2, action) is now in discard — can return it
                expect(context.bounce).toBeInZone('discard');

                context.player1.clickCard(context.bounce);

                expect(context.bounce).toBeInZone('hand');
            });

            it('should pass the optional return without moving any card', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.lyleTiberiusRourkeCrystallizedCommander);
                context.player1.clickPrompt('Play Lyle Tiberius Rourke');

                // Pass the optional return
                context.player1.clickPrompt('Choose nothing');

                expect(context.bounce).toBeInZone('discard');
            });
        });

        describe('[Plan\'s Changed] - mills 2 even if no action to return', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['lyle tiberius rourke_crystallized commander'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'pete_games referee'],
                        inkwell: 6
                    },
                    player2: {}
                });
            });

            it('should still mill 2 even when no action card ends up in discard', function () {
                const { context } = contextRef;

                const deckSizeBefore = context.player1.deck.length;

                context.player1.clickCard(context.lyleTiberiusRourkeCrystallizedCommander);
                context.player1.clickPrompt('Play Lyle Tiberius Rourke');

                // No valid action in discard — the targeting step auto-skips
                expect(context.player1.deck.length).toBe(deckSizeBefore - 2);
            });
        });
    });
});
