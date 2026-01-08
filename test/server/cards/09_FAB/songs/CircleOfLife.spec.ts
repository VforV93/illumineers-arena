describe('Circle of Life', function() {
    integration(function(contextRef) {
        describe('Circle of Life\'s ability, Play a character from your discard for free.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['circle of life'],
                        discard: ['basil_practiced detective', 'doc_bold knight', 'pete_games referee', 'genie_wish fulfilled'],
                        inkwell: 8
                    },
                    player2: {
                    }
                });
            });

            it('should allow playing a character from discard for free', function () {
                const { context } = contextRef;

                const initialExertedInk = context.player1.exertedInkCount;

                // Play Circle of Life
                context.player1.clickCard(context.circleOfLife);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Circle of Life',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Circle of Life');

                // Should be able to select any character from discard
                expect(context.player1).toBeAbleToSelectExactly([
                    context.basilPracticedDetective,
                    context.docBoldKnight,
                    context.peteGamesReferee,
                    context.genieWishFulfilled
                ]);

                // Select a character to play
                context.player1.clickCard(context.genieWishFulfilled);

                // Character should be in play
                expect(context.genieWishFulfilled).toBeInZone('character');

                // Song should be in discard
                expect(context.circleOfLife).toBeInZone('discard');

                // Should only have paid ink for Circle of Life (8 ink), not for Genie (7 ink)
                expect(context.player1.exertedInkCount).toBe(initialExertedInk + 8);
            });
        });

        describe('Circle of Life can be sung with Sing Together 8', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['circle of life'],
                        character: ['pete_games referee', 'winnie the pooh_hunny wizard'],
                        discard: ['doc_bold knight', 'basil_practiced detective'],
                        inkwell: 0
                    },
                    player2: {
                    }
                });
            });

            it('should be able to sing with characters totaling cost 8 or more', function () {
                const { context } = contextRef;

                // Click on Circle of Life to sing it
                context.player1.clickCard(context.circleOfLife);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Circle of Life (Sing Together)',
                    'Cancel'
                ]);

                context.player1.clickPrompt('Play Circle of Life (Sing Together)');

                // Should be able to select characters to sing together
                // Pete (cost 3) + Winnie (cost 5) = 8 total (exactly enough for Sing Together 8)
                expect(context.player1).toBeAbleToSelectExactly([
                    context.peteGamesReferee,
                    context.winnieThePoohHunnyWizard
                ]);

                // Select both characters for a total of 8
                context.player1.clickCard(context.peteGamesReferee);
                context.player1.clickCard(context.winnieThePoohHunnyWizard);
                context.player1.clickPrompt('Done');

                // Should now select a character from discard to play
                expect(context.player1).toBeAbleToSelectExactly([
                    context.docBoldKnight,
                    context.basilPracticedDetective
                ]);

                context.player1.clickCard(context.docBoldKnight);

                // Character should be in play
                expect(context.docBoldKnight).toBeInZone('character');

                // Song should be played and in discard
                expect(context.circleOfLife).toBeInZone('discard');

                // Characters should be exerted
                expect(context.peteGamesReferee.exerted).toBeTrue();
                expect(context.winnieThePoohHunnyWizard.exerted).toBeTrue();
            });

            it('should not be able to sing with characters totaling less than cost 8', function () {
                const { context } = contextRef;

                // Click on Circle of Life
                context.player1.clickCard(context.circleOfLife);

                // Should only have Sing Together option (no ink to pay normally)
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Circle of Life (Sing Together)',
                    'Cancel'
                ]);

                context.player1.clickPrompt('Play Circle of Life (Sing Together)');

                // Try to select only Pete (cost 3) (not enough)
                context.player1.clickCard(context.peteGamesReferee);

                // Should not have Done button enabled since total cost is less than 8
                expect(context.player1).not.toHaveEnabledPromptButton('Done');
            });
        });

        describe('Circle of Life with no ink and no singers', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['circle of life'],
                        character: [],
                        discard: ['basil_practiced detective'],
                        inkwell: 0
                    },
                    player2: {
                    }
                });
            });

            it('should not be playable without ink or singers', function () {
                const { context } = contextRef;

                // Try to click on Circle of Life
                context.player1.clickCard(context.circleOfLife);

                // Should not have any play options
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Cancel'
                ]);
            });
        });
    });
});

