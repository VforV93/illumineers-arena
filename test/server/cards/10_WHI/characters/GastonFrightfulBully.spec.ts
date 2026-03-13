describe('Gaston Frightful Bully', function() {
    integration(function(contextRef) {
        describe('Gaston Frightful Bully\'s ability [TOP THAT!]', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // gaston_frightful bully has Boost 2
                        character: ['gaston_frightful bully'],
                        deck: ['doc_bold knight', 'basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen', 'captain hook_forceful duelist']
                    }
                });
            });

            function applyTopThatTo(card) {
                const { context } = contextRef;

                context.player1.clickCard(context.gastonFrightfulBully);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                expect(context.gastonFrightfulBully.hasCardUnder()).toBeTrue();

                context.player1.passAction();
                context.player2.passAction();

                context.player1.clickCard(context.gastonFrightfulBully);
                context.player1.clickPrompt('Quest');

                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.captainHookForcefulDuelist]);
                context.player1.clickCard(card);
                context.player1.passAction();
            }

            it('should prevent the chosen opposing character from challenging and force them to quest if able during their next turn', function () {
                const { context } = contextRef;

                applyTopThatTo(context.elsaSnowQueen);

                const passButton = context.player2.currentPrompt().buttons.find((button) => button.text === 'Pass');
                expect(passButton).toBeDefined();
                expect(passButton.disabled).toBeTrue();

                context.player2.clickCard(context.elsaSnowQueen);
                expect(context.player2).toHaveExactPromptButtons(['Quest', 'Cancel']);
                context.player2.clickPrompt('Quest');

                expect(context.player2).toHaveEnabledPromptButton('Pass');
            });
        });

        describe('Gaston Frightful Bully\'s ability - no card under Gaston', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['gaston_frightful bully'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should not apply the restriction when Gaston has no card under him', function () {
                const { context } = contextRef;

                expect(context.gastonFrightfulBully.hasCardUnder()).toBeFalse();

                // Gaston quests - no ability triggers (no card under)
                context.player1.clickCard(context.gastonFrightfulBully);
                context.player1.clickPrompt('Quest');

                // No targeting prompt should appear
                context.player1.passAction();
                expect(context.elsaSnowQueen).toBeInZone('character');
            });
        });
    });
});
