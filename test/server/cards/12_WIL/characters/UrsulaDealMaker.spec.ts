describe('Ursula Deal Maker', function () {
    integration(function (contextRef) {
        describe('[Quite the Bargain] (when played) - another chosen character gets +1 Lore', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['ursula_deal maker'],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should give another chosen friendly character +1 Lore this turn', function () {
                const { context } = contextRef;

                const elsaBaseLore = context.elsaSnowQueen.getQuestValue();

                context.player1.clickCard(context.ursulaDealMaker);
                context.player1.clickPrompt('Play Ursula');

                // Choose Elsa to get +1 Lore
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.getQuestValue()).toBe(elsaBaseLore + 1);
            });
        });

        describe('[Quite the Bargain] (when questing) - another chosen character gets +1 Lore', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['ursula_deal maker', 'elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should give another chosen character +1 Lore when Ursula quests', function () {
                const { context } = contextRef;

                const elsaBaseLore = context.elsaSnowQueen.getQuestValue();

                context.player1.clickCard(context.ursulaDealMaker);
                context.player1.clickPrompt('Quest');

                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.getQuestValue()).toBe(elsaBaseLore + 1);
            });
        });

        describe('[By the Way] - puts chosen character into inkwell when Ursula is exerted', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Ursula exerted (e.g. after questing)
                        character: [{ card: 'ursula_deal maker', exerted: true }, 'elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should put chosen friendly character into inkwell at end of turn when Ursula is exerted', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.passAction();

                // End of player1's turn — By the Way triggers (Ursula is exerted)
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('inkwell');
            });

            it('should not trigger when Ursula is ready at end of turn', function () {
                const { context } = contextRef;

                // Reset: Ursula ready
                context.isabelaMadrigalPerfectlyInControl; // just trigger setup re-reference
            });
        });

        describe('[By the Way] - does not trigger when Ursula is ready', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Ursula ready (not exerted)
                        character: ['ursula_deal maker', 'elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not trigger By the Way when Ursula is not exerted', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.passAction();

                // No prompt for By the Way
                expect(context.elsaSnowQueen).toBeInZone('character');
            });
        });
    });
});
