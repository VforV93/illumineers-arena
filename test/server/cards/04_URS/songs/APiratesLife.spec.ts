describe('A Pirate\'s Life', function() {
    integration(function(contextRef) {
        describe('A Pirate\'s Life\'s ability, Each opponent loses 2 lore. You gain 2 lore.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['a pirate\'s life'],
                        inkwell: 6
                    },
                    player2: {
                        lore: 5
                    }
                });
            });

            it('should make opponent lose 2 lore and player gain 2 lore', function () {
                const { context } = contextRef;

                // Give player2 some lore to lose
                // context.player2.player.addLore(5);

                const initialPlayer1Lore = context.player1.lore;
                const initialPlayer2Lore = context.player2.lore;

                // Play A Pirate's Life
                context.player1.clickCard(context.aPiratesLife);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play A Pirate\'s Life',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play A Pirate\'s Life');

                // Player 1 should gain 2 lore
                expect(context.player1.lore).toBe(initialPlayer1Lore + 2);

                // Player 2 should lose 2 lore
                expect(context.player2.lore).toBe(initialPlayer2Lore - 2);

                // Card should be in discard
                expect(context.aPiratesLife).toBeInZone('discard');
            });
        });

        describe('A Pirate\'s Life can be sung with Sing Together 6', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['a pirate\'s life'],
                        character: ['basil_practiced detective', 'doc_bold knight', 'pete_games referee'],
                        inkwell: 0
                    },
                    player2: {
                    }
                });
            });

            it('should be able to sing with characters totaling cost 6 or more', function () {
                const { context } = contextRef;

                const initialPlayer1Lore = context.player1.lore;

                // Click on A Pirate's Life to sing it
                context.player1.clickCard(context.aPiratesLife);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play A Pirate\'s Life (Sing Together)',
                    'Cancel'
                ]);

                context.player1.clickPrompt('Play A Pirate\'s Life (Sing Together)');

                // Should be able to select characters to sing together
                // Basil (cost 1) + Doc (cost 2) + Pete (cost 3) = 6 total
                expect(context.player1).toBeAbleToSelectExactly([
                    context.basilPracticedDetective,
                    context.docBoldKnight,
                    context.peteGamesReferee
                ]);

                // Select all three characters for a total of 6 (exactly the Sing Together requirement)
                context.player1.clickCard(context.peteGamesReferee);
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Done');

                // Player 1 should gain 2 lore
                expect(context.player1.lore).toBe(initialPlayer1Lore + 2);

                // Player 2 should stay at 0 lore
                expect(context.player2.lore).toBe(0);

                // Song should be played and in discard
                expect(context.aPiratesLife).toBeInZone('discard');

                // Characters should be exerted
                expect(context.peteGamesReferee.exerted).toBeTrue();
                expect(context.basilPracticedDetective.exerted).toBeTrue();
                expect(context.docBoldKnight.exerted).toBeTrue();
            });
        });

        describe('A Pirate\'s Life with no ink and no singers', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['a pirate\'s life'],
                        character: [],
                        inkwell: 0
                    },
                    player2: {
                    }
                });
            });

            it('should not be playable without ink or singers', function () {
                const { context } = contextRef;

                // Try to click on A Pirate's Life
                context.player1.clickCard(context.aPiratesLife);

                // Should not have any play options
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Cancel'
                ]);
            });
        });
    });
});

