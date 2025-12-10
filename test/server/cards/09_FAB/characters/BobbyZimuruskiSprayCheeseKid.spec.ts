describe('Bobby Zimuruski Spray Cheese Kid', function() {
    integration(function(contextRef) {
        describe('Bobby Zimuruski Spray Cheese Kid\'s ability, [SO CHEESY] When you play this character, you may draw a card, then choose and discard a card.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['bobby zimuruski_spray cheese kid', 'basil_practiced detective', 'doc_bold knight'],
                        deck: ['pete_games referee', 'lilo_escape artist']
                    },
                    player2: {
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should allow player to use the ability to draw a card and then discard a card', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length; // 3 cards: bobby, basil, doc
                const initialDeckCount = context.player1.deck.length;

                // Play Bobby Zimuruski
                context.player1.clickCard(context.bobbyZimuruskiSprayCheeseKid);
                expect(context.player1).toHaveExactPromptButtons([
                    'Play Bobby Zimuruski',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Bobby Zimuruski');

                // Should be prompted to use the optional ability
                expect(context.player1).toHaveExactPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Should have drawn a card (hand increased by 1, deck decreased by 1)
                // After playing Bobby: hand = 2 (basil, doc), after drawing: hand = 3
                expect(context.player1.hand.length).toBe(initialHandCount); // 3 (basil, doc, +1 drawn)
                expect(context.player1.deck.length).toBe(initialDeckCount - 1);

                // Should be prompted to choose and discard a card
                expect(context.player1).toHavePrompt('Choose a card to discard for Bobby Zimuruski Spray Cheese Kid\'s effect');
                // Select a card to discard (use card name string to find it)
                context.player1.clickCard(context.basilPracticedDetective);

                // Should have discarded a card (hand back to 2: doc + drawn card)
                expect(context.player1.hand.length).toBe(initialHandCount - 1); // 2 (doc + drawn card)
                // Verify Basil was discarded by checking the discard zone
                expect(context.basilPracticedDetective).toBeInZone('discard');
                expect(context.bobbyZimuruskiSprayCheeseKid).toBeInZone('character');
            });

            it('should allow player to decline using the ability', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length; // 3 cards: bobby, basil, doc
                const initialDeckCount = context.player1.deck.length;

                // Play Bobby Zimuruski
                context.player1.clickCard(context.bobbyZimuruskiSprayCheeseKid);
                expect(context.player1).toHaveExactPromptButtons([
                    'Play Bobby Zimuruski',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Bobby Zimuruski');

                // Should be prompted to use the optional ability
                expect(context.player1).toHaveExactPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Pass');

                // Should not have drawn or discarded any cards
                // After playing Bobby: hand = 2 (basil, doc), no draw/discard
                expect(context.player1.hand.length).toBe(initialHandCount - 1); // 2 (basil, doc)
                expect(context.player1.deck.length).toBe(initialDeckCount);
                expect(context.bobbyZimuruskiSprayCheeseKid).toBeInZone('character');
            });

            it('should allow player to discard the card they just drew', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length; // 3 cards: bobby, basil, doc
                const initialDeckCount = context.player1.deck.length;

                // Play Bobby Zimuruski
                context.player1.clickCard(context.bobbyZimuruskiSprayCheeseKid);
                context.player1.clickPrompt('Play Bobby Zimuruski');

                // Use the ability
                context.player1.clickPrompt('Trigger');

                // Should have drawn a card
                // After playing Bobby: hand = 2 (basil, doc), after drawing: hand = 3
                expect(context.player1.hand.length).toBe(initialHandCount); // 3 (basil, doc, +1 drawn)
                expect(context.player1.deck.length).toBe(initialDeckCount - 1);
                expect(context.peteGamesReferee).toBeInZone('hand');

                // Should be able to discard the drawn card
                expect(context.player1).toHavePrompt('Choose a card to discard for Bobby Zimuruski Spray Cheese Kid\'s effect');
                context.player1.clickCard(context.peteGamesReferee);

                // Hand should be back to 2 (basil, doc) after discarding the drawn card
                expect(context.player1.hand.length).toBe(initialHandCount - 1); // 2 (basil, doc)
                expect(context.bobbyZimuruskiSprayCheeseKid).toBeInZone('character');
            });

            it('should be playable normally', function () {
                const { context } = contextRef;

                // Play Bobby Zimuruski
                context.player1.clickCard(context.bobbyZimuruskiSprayCheeseKid);
                expect(context.player1).toHaveExactPromptButtons([
                    'Play Bobby Zimuruski',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Bobby Zimuruski');

                // Decline the ability
                context.player1.clickPrompt('Pass');

                // Bobby should be in play
                expect(context.bobbyZimuruskiSprayCheeseKid).toBeInZone('character');
            });
        });
    });
});

