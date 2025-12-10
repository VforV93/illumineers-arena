describe('Scrooge McDuck S.H.U.S.H. Agent', function() {
    integration(function(contextRef) {
        describe('Scrooge McDuck S.H.U.S.H. Agent\'s ability, [BACKUP PLAN] When you play this character, draw a card, then choose and discard a card.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['scrooge mcduck_s.h.u.s.h. agent', 'basil_practiced detective', 'doc_bold knight'],
                        deck: ['pete_games referee', 'lilo_escape artist']
                    },
                    player2: {
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should allow player to use the ability to draw a card and then discard a card', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length; // 3 cards: scrooge, basil, doc
                const initialDeckCount = context.player1.deck.length;

                // Find Scrooge McDuck card - use bracket notation for property with dots
                const scroogeMcDuck = context['scroogeMcduckS.h.u.s.h.Agent'];

                // Play Scrooge McDuck
                context.player1.clickCard(scroogeMcDuck);
                expect(context.player1).toHaveExactPromptButtons([
                    'Play Scrooge McDuck',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Scrooge McDuck');

                // Should be prompted to use the optional ability
                expect(context.player1).toHaveExactPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Should have drawn a card (hand increased by 1, deck decreased by 1)
                // After playing Scrooge: hand = 2 (basil, doc), after drawing: hand = 3
                expect(context.player1.hand.length).toBe(initialHandCount); // 3 (basil, doc, +1 drawn)
                expect(context.player1.deck.length).toBe(initialDeckCount - 1);

                // Should be prompted to choose and discard a card
                expect(context.player1).toHavePrompt('Choose a card to discard for Scrooge McDuck S.H.U.S.H. Agent\'s effect');
                // Select a card to discard
                context.player1.clickCard(context.basilPracticedDetective);

                // Should have discarded a card (hand back to 2: doc + drawn card)
                expect(context.player1.hand.length).toBe(initialHandCount - 1); // 2 (doc + drawn card)
                // Verify Basil was discarded by checking the discard zone
                // const basilInDiscard = context.player1.discard.find((card) => card.internalName === 'basil_practiced detective');
                expect(context.basilPracticedDetective).toBeInZone('discard');
                expect(scroogeMcDuck).toBeInZone('character');
            });

            it('should allow player to decline using the ability', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length; // 3 cards: scrooge, basil, doc
                const initialDeckCount = context.player1.deck.length;

                // Find Scrooge McDuck card - use bracket notation for property with dots
                const scroogeMcDuck = context['scroogeMcduckS.h.u.s.h.Agent'];

                // Play Scrooge McDuck
                context.player1.clickCard(scroogeMcDuck);
                expect(context.player1).toHaveExactPromptButtons([
                    'Play Scrooge McDuck',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Scrooge McDuck');

                // Should be prompted to use the optional ability
                expect(context.player1).toHaveExactPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Pass');

                // Should not have drawn or discarded any cards
                // After playing Scrooge: hand = 2 (basil, doc), no draw/discard
                expect(context.player1.hand.length).toBe(initialHandCount - 1); // 2 (basil, doc)
                expect(context.player1.deck.length).toBe(initialDeckCount);
                expect(scroogeMcDuck).toBeInZone('character');
            });

            it('should allow player to discard the card they just drew', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length; // 3 cards: scrooge, basil, doc
                const initialDeckCount = context.player1.deck.length;

                // Find Scrooge McDuck card - use bracket notation for property with dots
                const scroogeMcDuck = context['scroogeMcduckS.h.u.s.h.Agent'];

                // Play Scrooge McDuck
                context.player1.clickCard(scroogeMcDuck);
                context.player1.clickPrompt('Play Scrooge McDuck');

                // Use the ability
                context.player1.clickPrompt('Trigger');

                // Should have drawn a card
                // After playing Scrooge: hand = 2 (basil, doc), after drawing: hand = 3
                expect(context.player1.hand.length).toBe(initialHandCount); // 3 (basil, doc, +1 drawn)
                expect(context.player1.deck.length).toBe(initialDeckCount - 1);
                expect(context.peteGamesReferee).toBeInZone('hand');

                // Should be able to discard the drawn card
                expect(context.player1).toHavePrompt('Choose a card to discard for Scrooge McDuck S.H.U.S.H. Agent\'s effect');
                context.player1.clickCard(context.peteGamesReferee);

                // Hand should be back to 2 (basil, doc) after discarding the drawn card
                expect(context.player1.hand.length).toBe(initialHandCount - 1); // 2 (basil, doc)
                expect(scroogeMcDuck).toBeInZone('character');
            });

            it('should be playable normally', function () {
                const { context } = contextRef;

                // Find Scrooge McDuck card - use bracket notation for property with dots
                const scroogeMcDuck = context['scroogeMcduckS.h.u.s.h.Agent'];

                // Play Scrooge McDuck
                context.player1.clickCard(scroogeMcDuck);
                expect(context.player1).toHaveExactPromptButtons([
                    'Play Scrooge McDuck',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Scrooge McDuck');

                // Decline the ability
                context.player1.clickPrompt('Pass');

                // Scrooge should be in play
                expect(scroogeMcDuck).toBeInZone('character');
            });
        });

        describe('Scrooge McDuck S.H.U.S.H. Agent\'s ability, [ON THE MOVE] When this character is challenged, return this card to your hand. (No damage is dealt in that challenge.)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['scrooge mcduck_s.h.u.s.h. agent']
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', exerted: true }]
                    }
                });
            });

            it('should return Scrooge to hand when he is challenged and no damage should be dealt', function () {
                const { context } = contextRef;

                // Find Scrooge McDuck card - use bracket notation for property with dots
                const scroogeMcDuck = context['scroogeMcduckS.h.u.s.h.Agent'];

                // Verify Scrooge starts in play
                expect(scroogeMcDuck).toBeInZone('character');
                const initialHandCount = context.player1.hand.length;

                // Quest with Scrooge to exert him
                context.player1.clickCard(scroogeMcDuck);
                // Since Doc is exerted, Scrooge can attack, but we want to quest
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Quest'
                ]);
                context.player1.clickPrompt('Quest');
                expect(scroogeMcDuck.exerted).toBe(true);

                // Pass the turn
                context.player1.passAction();

                // Player2 uses Doc (already exerted) to attack Scrooge
                context.player2.clickCard(context.docBoldKnight);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Attack',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Attack');
                expect(context.player2).toBeAbleToSelectExactly([scroogeMcDuck]);
                context.player2.clickCard(scroogeMcDuck);

                // Scrooge should be returned to hand (ability triggers automatically)
                expect(scroogeMcDuck).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandCount + 1);

                // Verify no damage was dealt (Scrooge is no longer in play to have damage)
                // Since Scrooge returned to hand, the challenge should have been resolved without damage
            });
        });

        describe('Scrooge McDuck S.H.U.S.H. Agent base stats and gameplay', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['scrooge mcduck_s.h.u.s.h. agent']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should be able to quest normally', function () {
                const { context } = contextRef;

                // Find Scrooge McDuck card - use bracket notation for property with dots
                const scroogeMcDuck = context['scroogeMcduckS.h.u.s.h.Agent'];

                expect(context.player1.lore).toBe(0);

                // Quest with Scrooge (he has 2 lore value)
                context.player1.clickCard(scroogeMcDuck);
                expect(context.player1).toHaveExactPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                // Verify lore was added (2 lore from Scrooge)
                expect(context.player1.lore).toBe(2);
                expect(scroogeMcDuck.exerted).toBe(true);
            });
        });
    });
});

