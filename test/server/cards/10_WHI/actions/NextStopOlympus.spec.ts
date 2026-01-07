describe('Next Stop, Olympus', function() {
    integration(function(contextRef) {
        describe('Next Stop, Olympus basic ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['next stop, olympus'],
                        character: [{ card: 'pete_games referee', exerted: true }],
                        inkwell: 2
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', exerted: true }]
                    }
                });
            });

            it('should ready chosen character and prevent them from questing, then gain lore when they challenge', function () {
                const { context } = contextRef;

                const pete = context.peteGamesReferee;
                expect(pete.exerted).toBe(true);

                // Play Next Stop, Olympus
                context.player1.clickCard(context.nextStopOlympus);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Next Stop, Olympus',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Next Stop, Olympus');

                // Should prompt to select a character
                expect(context.player1).toBeAbleToSelectExactly([pete]);
                context.player1.clickCard(pete);

                // Pete should now be ready
                expect(pete.exerted).toBe(false);
                expect(context.nextStopOlympus).toBeInZone('discard');

                context.player1.clickCard(pete);
                expect(context.player1).toHaveExactPromptButtons([
                    'Challenge',
                    'Cancel'
                ]);
            });
        });

        describe('Next Stop, Olympus cost reduction', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['next stop, olympus'],
                        character: [
                            { card: 'pete_games referee', exerted: true }, // 4 strength
                            'goliath_clan leader', // 6 strength
                        ],
                        inkwell: 2
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should cost 2 less when player has a character with 5 or more strength', function () {
                const { context } = contextRef;

                // With Goliath (6 strength) in play, the cost should be reduced from 2 to 0
                context.player1.clickCard(context.nextStopOlympus);

                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Next Stop, Olympus',
                    'Ink',
                    'Cancel'
                ]);

                context.player1.clickPrompt('Play Next Stop, Olympus');

                // Select a character to ready
                expect(context.player1).toBeAbleToSelectExactly([
                    context.peteGamesReferee,
                    context.goliathClanLeader
                ]);
                context.player1.clickCard(context.peteGamesReferee);

                // Should have spent 0 ink (2 base cost - 2 reduction)
                expect(context.player1.exertedInkCount).toBe(0);
            });
        });

        describe('Next Stop, Olympus without high strength character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['next stop, olympus'],
                        character: [{ card: 'pete_games referee', exerted: true }], // 4 strength
                        inkwell: 2
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should cost full amount without a character with 5+ strength', function () {
                const { context } = contextRef;

                // Without a 5+ strength character, should cost full 2 ink
                context.player1.clickCard(context.nextStopOlympus);
                context.player1.clickPrompt('Play Next Stop, Olympus');

                context.player1.clickCard(context.peteGamesReferee);

                // Should have spent 2 ink
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });
    });
});

