describe('Pizza Planet Spaceport', function () {
    integration(function (contextRef) {
        // =====================================================================
        // \You Are Clear to Enter\ — Toy characters move here for free
        // =====================================================================
        describe('when a Toy character tries to move here', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jessie_lively cowgirl'],
                        location: ['pizza planet_spaceport'],
                        inkwell: 0
                    },
                    player2: {}
                });
            });

            it('should allow the Toy character to move here without spending any ink', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.jessieLivelyCowgirl);
                expect(context.player1).toHaveEnabledPromptButton('Move to Location');
                context.player1.clickPrompt('Move to Location');

                // Pizza Planet is the only location — select it
                expect(context.player1).toBeAbleToSelectExactly([context.pizzaPlanetSpaceport]);
                context.player1.clickCard(context.pizzaPlanetSpaceport);

                // No Trigger/Pass prompt — move is unconditionally free
                expect(context.jessieLivelyCowgirl.isInLocation(context.pizzaPlanetSpaceport)).toBeTrue();
                expect(context.player1.exertedInkCount).toBe(0);
            });
        });

        describe('when a non-Toy character tries to move here with no ink', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pete_games referee'],
                        location: ['pizza planet_spaceport'],
                        inkwell: 0
                    },
                    player2: {}
                });
            });

            it('should NOT allow the non-Toy character to move here for free', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.peteGamesReferee);
                // With 0 ink and a move cost of 2, no legal location targets exist
                expect(context.player1).not.toHaveEnabledPromptButton('Move to Location');
            });
        });

        describe('when a non-Toy character has enough ink', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pete_games referee'],
                        location: ['pizza planet_spaceport'],
                        inkwell: 2
                    },
                    player2: {}
                });
            });

            it('should allow the non-Toy character to move here by paying the full 2 ink cost', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.peteGamesReferee);
                expect(context.player1).toHaveEnabledPromptButton('Move to Location');
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.pizzaPlanetSpaceport);

                expect(context.peteGamesReferee.isInLocation(context.pizzaPlanetSpaceport)).toBeTrue();
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });

        // =====================================================================
        // \Heavily Guarded\ — challenger loses 1 lore when a character here is challenged
        // =====================================================================
        describe('when a character at this location is challenged', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'elsa_snow queen', exerted: true }],
                        location: [{ card: 'pizza planet_spaceport', charactersIn: ['elsa_snow queen'] }]
                    },
                    player2: {
                        character: ['doc_bold knight'],
                        lore: 5
                    }
                });
            });

            it('should make the challenger lose 1 lore', function () {
                const { context } = contextRef;

                const initialPlayer2Lore = context.player2.lore;

                // Player1 has nothing to do this turn — pass to player2
                context.player1.passAction();

                // Player2 challenges Elsa who is at Pizza Planet
                context.player2.clickCard(context.docBoldKnight);
                expect(context.player2).toHaveEnabledPromptButton('Challenge');
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.elsaSnowQueen);

                // Heavily Guarded: player2 (the challenger) loses 1 lore
                expect(context.player2.lore).toBe(initialPlayer2Lore - 1);
            });
        });
    });
});
