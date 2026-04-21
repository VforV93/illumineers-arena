describe('Helga Sinclair No Backup Needed', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Crisis Management] — cost reduced by 2 when 2+ cards put into player's discard this turn
        // Helga base cost: 4, reduced cost: 2
        // =====================================================================
        describe('[Crisis Management] - costs 2 less when 2+ cards were put into discard this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['helga sinclair_no backup needed'],
                        // lenny (W:2) and agustin (W:2) will be banished when challenging pete (S:3)
                        character: ['lenny_toy binoculars', 'agustin madrigal_clumsy dad'],
                        inkwell: 2,  // only enough for the reduced cost of 2
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }],
                    },
                });
            });

            it('should cost 2 ink after 2 own characters are banished this turn (base 4 - 2 discount)', function () {
                const { context } = contextRef;

                // Challenge 1: lenny (S:0, W:2) vs pete (S:3) → lenny banished → 1 card in discard this turn
                context.player1.clickCard(context.lennyToyBinoculars);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.lennyToyBinoculars).toBeInZone('discard');

                // Challenge 2: agustin (S:2, W:2) vs pete (S:3, still exerted) → agustin banished → 2 cards in discard this turn
                context.player1.clickCard(context.agustinMadrigalClumsyDad);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.agustinMadrigalClumsyDad).toBeInZone('discard');

                // Play Helga — with only 2 ink available, the reduced cost should allow it
                context.player1.clickCard(context.helgaSinclairNoBackupNeeded);
                context.player1.clickPrompt('Play Helga Sinclair');

                expect(context.helgaSinclairNoBackupNeeded).toBeInZone('character');
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });

        describe('[Crisis Management] - full cost when fewer than 2 cards were put into discard this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['helga sinclair_no backup needed'],
                        character: ['lenny_toy binoculars'],
                        inkwell: 2,  // only 2 ink — not enough at full cost of 4
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }],
                    },
                });
            });

            it('should not allow playing Helga with only 2 ink when condition is not met (base cost 4)', function () {
                const { context } = contextRef;

                // Only 1 character banished this turn — condition not met
                context.player1.clickCard(context.lennyToyBinoculars);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.lennyToyBinoculars).toBeInZone('discard');

                // With only 2 ink and no discount, Helga (cost 4) cannot be played
                context.player1.clickCard(context.helgaSinclairNoBackupNeeded);
                expect(context.player1).not.toHaveEnabledPromptButton('Play Helga Sinclair');
            });
        });

        describe('[Crisis Management] - no discount when 0 cards were put into discard this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['helga sinclair_no backup needed'],
                        inkwell: 2,  // only 2 ink — not enough at full cost of 4
                    },
                    player2: {
                        character: ['pete_games referee'],
                    },
                });
            });

            it('should not apply discount when 0 cards were put into discard this turn', function () {
                const { context } = contextRef;

                // No cards discarded this turn — condition not met, full cost of 4 applies
                context.player1.clickCard(context.helgaSinclairNoBackupNeeded);
                expect(context.player1).not.toHaveEnabledPromptButton('Play Helga Sinclair');
            });
        });
    });
});
