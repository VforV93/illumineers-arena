describe('Cobra Bubbles Dedicated Official', function() {
    integration(function(contextRef) {
        describe('[AURA OF AUTHORITY] - quest triggers targeting opposing character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['cobra bubbles_dedicated official'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen', 'captain hook_forceful duelist']
                    }
                });
            });

            it('should force chosen opposing character to quest and prevent challenging during their next turn', function () {
                const { context } = contextRef;

                // Cobra Bubbles quests
                context.player1.clickCard(context.cobraBubblesDedicatedOfficial);
                context.player1.clickPrompt('Quest');

                // Should be able to select opposing characters
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.captainHookForcefulDuelist]);
                context.player1.clickCard(context.elsaSnowQueen);

                context.player1.passAction();

                // Pass to opponent's turn — the delayed effect activates
                const passButton = context.player2.currentPrompt().buttons.find((button) => button.text === 'Pass');
                expect(passButton).toBeDefined();
                expect(passButton.disabled).toBeTrue();

                // Elsa must quest — can't pass, can't challenge
                context.player2.clickCard(context.elsaSnowQueen);
                expect(context.player2).toHaveExactPromptButtons(['Quest', 'Cancel']);
                context.player2.clickPrompt('Quest');

                // After Elsa quests, opponent should be able to pass
                expect(context.player2).toHaveEnabledPromptButton('Pass');
            });
        });

        describe('[AURA OF AUTHORITY] - effect only lasts one turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['cobra bubbles_dedicated official'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should not restrict the opposing character after the affected turn ends', function () {
                const { context } = contextRef;

                // Cobra Bubbles quests and targets Elsa
                context.player1.clickCard(context.cobraBubblesDedicatedOfficial);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(context.elsaSnowQueen);

                context.player1.passAction();

                // Opponent's turn: Elsa must quest
                context.player2.clickCard(context.elsaSnowQueen);
                context.player2.clickPrompt('Quest');
                context.player2.passAction();

                // Player 1's turn — pass
                context.player1.passAction();

                // Player 2's second turn — Elsa should be free to act normally now (she's exerted from questing, so she can't do anything yet, but the restriction is gone)
                // The key check is that Pass is enabled (no forced quest)
                expect(context.player2).toHaveEnabledPromptButton('Pass');
            });
        });
    });
});
