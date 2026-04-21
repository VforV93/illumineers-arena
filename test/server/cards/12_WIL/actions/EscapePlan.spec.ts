describe('Escape Plan', function () {
    integration(function (contextRef) {
        // =====================================================================
        // Happy path — 2+ cards in discard this turn unlocks Escape Plan
        // =====================================================================
        describe('when 2+ cards were put into discard this turn, each player inks 2 characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['escape plan'],
                        character: ['lenny_toy binoculars', 'agustin madrigal_clumsy dad', 'doc_bold knight', 'elsa_snow queen'],
                        inkwell: 5,
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }, 'stitch_carefree surfer', 'ariel_adventurous collector'],
                    },
                });
            });

            it('should allow playing Escape Plan and have each player ink 2 characters', function () {
                const { context } = contextRef;

                // Challenge 1: lenny (S:0, W:2) vs pete (S:3) → lenny banished (1 card in discard this turn)
                context.player1.clickCard(context.lennyToyBinoculars);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.lennyToyBinoculars).toBeInZone('discard');

                // Challenge 2: agustin (S:2, W:2) vs pete (S:3, still exerted) → agustin banished (2 cards in discard this turn)
                context.player1.clickCard(context.agustinMadrigalClumsyDad);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.agustinMadrigalClumsyDad).toBeInZone('discard');

                // Play Escape Plan — condition met
                context.player1.clickCard(context.escapePlan);
                context.player1.clickPrompt('Play Escape Plan');

                // Player1 selects exactly 2 of their characters to ink
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Done');

                expect(context.docBoldKnight).toBeInZone('inkwell');
                expect(context.elsaSnowQueen).toBeInZone('inkwell');

                // Player2 selects exactly 2 of their characters to ink
                context.player2.clickCard(context.stitchCarefreeSurfer);
                context.player2.clickCard(context.arielAdventurousCollector);
                context.player2.clickPrompt('Done');

                expect(context.stitchCarefreeSurfer).toBeInZone('inkwell');
                expect(context.arielAdventurousCollector).toBeInZone('inkwell');

                expect(context.escapePlan).toBeInZone('discard');
            });
        });

        // =====================================================================
        // Play restriction — 0 cards in discard this turn blocks Escape Plan
        // =====================================================================
        describe('when no cards were put into discard this turn, Escape Plan cannot be played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['escape plan'],
                        inkwell: 5,
                    },
                    player2: {},
                });
            });

            it('should not show Play Escape Plan as an enabled option', function () {
                const { context } = contextRef;

                // EscapePlan is not ink-convertible and has a play restriction active → not selectable
                expect(context.player1).not.toBeAbleToSelect(context.escapePlan);
            });
        });
    });
});
