describe('Mirage Super Recruiter', function () {
    integration(function (contextRef) {
        describe('[Business Arrangement] - draws a card when a Super character is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mr. incredible_taking out the trash'],
                        hand: ['mirage_super recruiter'],
                        deck: ['basil_practiced detective'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should draw 1 card when triggered and a Super character is in play', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.mirageSuperRecruiter);
                context.player1.clickPrompt('Play Mirage');

                // Mr. Incredible is Super — Business Arrangement triggers
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });

        describe('[Business Arrangement] - draws a card when a Hero character is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['mirage_super recruiter'],
                        deck: ['basil_practiced detective'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should draw 1 card when triggered and a Hero character is in play', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.mirageSuperRecruiter);
                context.player1.clickPrompt('Play Mirage');

                // Elsa is a Hero — Business Arrangement triggers
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });

        describe('[Business Arrangement] - passing does not draw a card', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['mirage_super recruiter'],
                        deck: ['basil_practiced detective'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should not draw when ability is passed', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.mirageSuperRecruiter);
                context.player1.clickPrompt('Play Mirage');

                context.player1.clickPrompt('Pass');

                expect(context.player1.hand.length).toBe(initialHandSize - 1);
            });
        });

        describe('[Business Arrangement] - does not trigger when no Super or Hero in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pete_games referee'],
                        hand: ['mirage_super recruiter'],
                        deck: ['basil_practiced detective'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should not trigger when no Super or Hero character is in play', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.mirageSuperRecruiter);
                context.player1.clickPrompt('Play Mirage');

                // Pete is not Super or Hero — no Trigger/Pass prompt
                // hand size decreases by 1 (Mirage played, no draw)
                expect(context.player1.hand.length).toBe(initialHandSize - 1);
            });
        });
    });
});
