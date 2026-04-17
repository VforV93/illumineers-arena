describe('Firefly Swarm', function () {
    integration(function (contextRef) {
        // =====================================================================
        // Choice 1 — Banish chosen character with 2 strength or less
        // =====================================================================
        describe('Choice 1 - banish a character with 2 strength or less', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['firefly swarm'],
                        inkwell: 3,
                    },
                    player2: {
                        character: ['lenny_toy binoculars', 'pete_games referee'],
                    },
                });
            });

            it('should banish a character with 2 strength or less and not allow targeting stronger characters', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.fireflySwarm);
                context.player1.clickPrompt('Play Firefly Swarm');

                expect(context.player1).toHaveEnabledPromptButton('Banish chosen character with 2 <STRENGTH> or less');
                context.player1.clickPrompt('Banish chosen character with 2 <STRENGTH> or less');

                // Lenny (S:0) is selectable; Pete (S:3) is not
                expect(context.player1).toBeAbleToSelect(context.lennyToyBinoculars);
                expect(context.player1).not.toBeAbleToSelect(context.peteGamesReferee);

                context.player1.clickCard(context.lennyToyBinoculars);

                expect(context.lennyToyBinoculars).toBeInZone('discard');
                expect(context.peteGamesReferee).toBeInZone('character');
                expect(context.fireflySwarm).toBeInZone('discard');
            });
        });

        // =====================================================================
        // Choice 2 — condition met: 2+ other cards put in player's discard this turn
        // =====================================================================
        describe('Choice 2 - available when 2+ of player\'s cards went to discard this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['firefly swarm'],
                        // lenny (W:2) and agustin (W:2) will be banished when challenging pete (S:3)
                        character: ['lenny_toy binoculars', 'agustin madrigal_clumsy dad'],
                        inkwell: 3,
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }],
                    },
                });
            });

            it('should unlock choice 2 after 2 own characters are banished, allowing banish of any character', function () {
                const { context } = contextRef;

                // Challenge 1: lenny (S:0, W:2) vs pete (S:3) → lenny banished → 1 card in player1 discard this turn
                context.player1.clickCard(context.lennyToyBinoculars);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.lennyToyBinoculars).toBeInZone('discard');

                // Challenge 2: agustin (S:2, W:2) vs pete (S:3, still exerted) → agustin banished → 2 cards in player1 discard this turn
                context.player1.clickCard(context.agustinMadrigalClumsyDad);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.agustinMadrigalClumsyDad).toBeInZone('discard');

                // Play Firefly Swarm — both choices now available
                context.player1.clickCard(context.fireflySwarm);
                context.player1.clickPrompt('Play Firefly Swarm');

                expect(context.player1).toHaveEnabledPromptButton('Banish chosen character with 2 <STRENGTH> or less');
                expect(context.player1).toHaveEnabledPromptButton('If 2 or more other cards were put into your discard this turn, banish chosen character');

                // Use choice 2 to banish Pete (S:3 — would NOT be selectable via choice 1)
                context.player1.clickPrompt('If 2 or more other cards were put into your discard this turn, banish chosen character');

                expect(context.player1).toBeAbleToSelect(context.peteGamesReferee);
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee).toBeInZone('discard');
                expect(context.fireflySwarm).toBeInZone('discard');
            });
        });

        // =====================================================================
        // Choice 2 locked — only 1 card went to discard this turn
        // =====================================================================
        describe('Choice 2 - NOT available when fewer than 2 cards went to discard this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['firefly swarm'],
                        character: ['lenny_toy binoculars'],
                        inkwell: 3,
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }],
                    },
                });
            });

            it('should only show choice 1 when fewer than 2 own cards went to discard this turn', function () {
                const { context } = contextRef;

                // Only 1 character banished this turn
                context.player1.clickCard(context.lennyToyBinoculars);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.lennyToyBinoculars).toBeInZone('discard');

                context.player1.clickCard(context.fireflySwarm);
                context.player1.clickPrompt('Play Firefly Swarm');

                expect(context.player1).toHaveEnabledPromptButton('Banish chosen character with 2 <STRENGTH> or less');
                expect(context.player1).not.toHaveEnabledPromptButton('If 2 or more other cards were put into your discard this turn, banish chosen character');
            });
        });

        // =====================================================================
        // Choice 2 locked — no cards went to discard this turn
        // =====================================================================
        describe('Choice 2 - not available when no other cards went to discard this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['firefly swarm'],
                        inkwell: 3,
                    },
                    player2: {
                        character: ['pete_games referee'],
                    },
                });
            });

            it('should only show choice 1 when no other cards were put into discard this turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.fireflySwarm);
                context.player1.clickPrompt('Play Firefly Swarm');

                expect(context.player1).toHaveEnabledPromptButton('Banish chosen character with 2 <STRENGTH> or less');
                expect(context.player1).not.toHaveEnabledPromptButton('If 2 or more other cards were put into your discard this turn, banish chosen character');
            });
        });
    });
});
