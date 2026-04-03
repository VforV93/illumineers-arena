describe('Gantu - Experienced Enforcer', function() {
    integration(function(contextRef) {
        describe('[DON\'T GET ANY IDEAS] Each player pays 2 more to play actions or items', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['gantu_experienced enforcer'],
                        // Lantern costs 2, with +2 tax = 4 ink needed
                        hand: ['lantern'],
                        inkwell: ['elsa_snow queen', 'ariel_adventurous collector', 'doc_bold knight']
                    },
                    player2: {
                        // Coconut Basket costs 3, with +2 tax = 5 ink needed
                        hand: ['coconut basket'],
                        inkwell: ['elsa_snow queen', 'ariel_adventurous collector', 'doc_bold knight', 'basil_practiced detective']
                    }
                });
            });

            it('should prevent playing own items when not enough ink for the taxed cost', function () {
                const { context } = contextRef;

                // Lantern costs 2, +2 tax = 4. Player1 has 3 ink — can't afford it
                expect(context.lantern).toBeInZone('hand');
            });

            it('should prevent opponent from playing items when not enough ink for the taxed cost', function () {
                const { context } = contextRef;

                // Pass to opponent's turn
                context.player1.passAction();

                // Coconut Basket costs 3, +2 tax = 5. Player2 has 4 ink — can't afford it
                context.player2.clickCard(context.coconutBasket);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Ink',
                    'Cancel'
                ]);
            });
        });

        describe('[DON\'T GET ANY IDEAS] should NOT increase cost of characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['gantu_experienced enforcer']
                    },
                    player2: {
                        hand: ['doc_bold knight'],
                        inkwell: ['elsa_snow queen', 'ariel_adventurous collector', 'basil_practiced detective']
                    }
                });
            });

            it('should NOT affect character play costs', function () {
                const { context } = contextRef;

                // Pass to opponent's turn
                context.player1.passAction();

                // Doc costs 3, no tax on characters. Player2 has 3 ink — can afford it
                context.player2.clickCard(context.docBoldKnight);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Play Doc',
                    'Cancel'
                ]);
            });
        });

        describe('[DON\'T GET ANY IDEAS] should also increase cost of actions', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['gantu_experienced enforcer']
                    },
                    player2: {
                        // Fire the Cannons costs 3, with +2 tax = 5. Player2 has 4 ink — can't afford it
                        hand: ['fire the cannons!'],
                        inkwell: ['elsa_snow queen', 'ariel_adventurous collector', 'doc_bold knight', 'basil_practiced detective']
                    }
                });
            });

            it('should also increase the cost of actions by 2', function () {
                const { context } = contextRef;

                // Pass to opponent's turn
                context.player1.passAction();

                // Fire the Cannons costs 3, +2 tax = 5. Player2 has 4 ink — can't afford it
                context.player2.clickCard(context.fireTheCannons);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Cancel'
                ]);
            });
        });
    });
});
