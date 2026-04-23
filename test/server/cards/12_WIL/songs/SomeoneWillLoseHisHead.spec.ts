describe('Someone Will Lose His Head', function () {
    integration(function (contextRef) {
        // =====================================================================
        // Happy path — all opposing characters get -2 strength this turn
        // =====================================================================
        describe('each opposing character gets -2 strength this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['someone will lose his head'],
                        character: ['doc_bold knight'],
                        inkwell: 5,
                    },
                    player2: {
                        character: ['pete_games referee', 'elsa_snow queen'],
                    },
                });
            });

            it('should reduce all opposing characters strength by 2', function () {
                const { context } = contextRef;

                const peteStrengthBefore = context.peteGamesReferee.getStrength();
                const elsaStrengthBefore = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.someoneWillLoseHisHead);
                context.player1.clickPrompt('Play Someone Will Lose His Head');

                expect(context.peteGamesReferee.getStrength()).toBe(peteStrengthBefore - 2);
                expect(context.elsaSnowQueen.getStrength()).toBe(elsaStrengthBefore - 2);
                expect(context.someoneWillLoseHisHead).toBeInZone('discard');
            });

            it('should not affect own characters', function () {
                const { context } = contextRef;

                const docStrengthBefore = context.docBoldKnight.getStrength();

                context.player1.clickCard(context.someoneWillLoseHisHead);
                context.player1.clickPrompt('Play Someone Will Lose His Head');

                expect(context.docBoldKnight.getStrength()).toBe(docStrengthBefore);
            });
        });

        // =====================================================================
        // Effect expires at end of turn
        // =====================================================================
        describe('the -2 strength expires at the end of the turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['someone will lose his head'],
                        inkwell: 5,
                    },
                    player2: {
                        character: ['pete_games referee'],
                    },
                });
            });

            it('should restore strength at the start of the next turn', function () {
                const { context } = contextRef;

                const peteStrengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.someoneWillLoseHisHead);
                context.player1.clickPrompt('Play Someone Will Lose His Head');

                expect(context.peteGamesReferee.getStrength()).toBe(peteStrengthBefore - 2);

                context.player1.passAction();
                context.player2.passAction();

                // Start of player1's next turn — effect expires
                expect(context.peteGamesReferee.getStrength()).toBe(peteStrengthBefore);
            });
        });

        // =====================================================================
        // Can be sung by a character with cost 3 or more
        // =====================================================================
        describe('can be sung by a character with cost 3 or more', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['someone will lose his head'],
                        // elsa_snow queen has cost 3 — meets the singer threshold
                        character: ['elsa_snow queen'],
                        inkwell: 0,
                    },
                    player2: {
                        character: ['pete_games referee'],
                    },
                });
            });

            it('should allow a cost-3 character to sing the song for free', function () {
                const { context } = contextRef;

                const peteStrengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.someoneWillLoseHisHead);
                context.player1.clickPrompt('Play Someone Will Lose His Head (Sing)');

                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.exerted).toBeTrue();
                expect(context.peteGamesReferee.getStrength()).toBe(peteStrengthBefore - 2);
                expect(context.someoneWillLoseHisHead).toBeInZone('discard');
            });
        });
    });
});
