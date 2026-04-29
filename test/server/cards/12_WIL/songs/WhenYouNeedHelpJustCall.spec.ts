describe('When You Need Help, Just Call', function () {
    integration(function (contextRef) {
        describe('[condition met] - opponent has more characters; play char cost ≤ 4 for free', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['when you need help, just call', 'doc_bold knight'],
                        inkwell: 5
                        // No characters in play — player2 has 1 → condition met
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should offer to play a character for free when opponent has more characters', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.whenYouNeedHelpJustCall);
                context.player1.clickPrompt('Play When You Need Help, Just Call');

                // Condition met (player2 has 1 char, player1 has 0) → optional prompt
                context.player1.clickPrompt('Trigger');

                // Select Doc (cost=2 ≤ 4) from hand — plays automatically
                context.player1.clickCard(context.docBoldKnight);
                // Doc's [Drastic Measures] triggered ability fires — skip it
                context.player1.clickPrompt('Pass');

                expect(context.docBoldKnight).toBeInZone('character');
                // Only 3 ink spent for the song itself, Doc was free
                expect(context.player1.exertedInkCount).toBe(3);
            });

            it('should allow passing the optional play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.whenYouNeedHelpJustCall);
                context.player1.clickPrompt('Play When You Need Help, Just Call');

                context.player1.clickPrompt('Pass');

                expect(context.docBoldKnight).toBeInZone('hand');
            });
        });

        describe('[condition not met] - equal characters; no effect', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['when you need help, just call', 'doc_bold knight'],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                        // player2 has 1, player1 has 1 — equal, condition not met
                    }
                });
            });

            it('should not trigger the optional play when character counts are equal', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.whenYouNeedHelpJustCall);
                context.player1.clickPrompt('Play When You Need Help, Just Call');

                // No optional prompt — condition not met
                // Doc stays in hand
                expect(context.docBoldKnight).toBeInZone('hand');
            });
        });

        describe('[singing] - cost-3 character can sing the song', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['when you need help, just call', 'elsa_snow queen'],
                        // Pete (cost=3) is the singer
                        character: ['pete_games referee'],
                        inkwell: 0
                    },
                    player2: {
                        character: ['doc_bold knight', 'stitch_carefree surfer']
                        // player2 has 2, player1 has 1 → condition met
                    }
                });
            });

            it('should allow a cost-3 character to sing and trigger the optional play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.whenYouNeedHelpJustCall);
                context.player1.clickPrompt('Play When You Need Help, Just Call (Sing)');

                // Pete (cost=3) sings the song
                context.player1.clickCard(context.peteGamesReferee);

                // Condition met (player2 has 2, player1 has 1) → optional prompt
                context.player1.clickPrompt('Trigger');

                // Select Elsa (cost=3 ≤ 4) from hand — plays automatically
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('character');
                // Pete is exerted (sang the song), 0 ink spent
                expect(context.peteGamesReferee.exerted).toBeTrue();
                expect(context.player1.exertedInkCount).toBe(0);
            });
        });
    });
});
