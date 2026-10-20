describe('Action window Pass', function() {
    integration(function(contextRef) {
        describe('when a Reckless character can challenge', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['liquidator_iced over']
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('rejects a crafted pass sent while the Pass button is disabled', function () {
                const { context } = contextRef;

                const passButton = context.player1.currentPrompt().buttons.find((button) => button.text === 'Pass');
                expect(passButton.disabled).toBeTrue();

                context.game.menuButton(context.player1Object.id, 'pass', passButton.uuid);
                context.game.continue();

                expect(context.player1).toBeActivePlayer();
            });

            it('rejects a pass in the action window itself, independent of the rendered buttons', function () {
                const { context } = contextRef;

                // Calling menuCommand directly skips UiPrompt's disabled-button check, so this covers the
                // action window recomputing the Reckless condition on its own.
                const actionWindow = context.game.currentActionWindow;
                expect(actionWindow.menuCommand(context.player1Object, 'pass', actionWindow.uuid)).toBeFalse();
                context.game.continue();

                expect(context.player1).toBeActivePlayer();
            });

            it('allows passing once the Reckless character has challenged', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.liquidatorIcedOver);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                context.player1.passAction();

                expect(context.player2).toBeActivePlayer();
            });
        });

        describe('when a must-quest character can quest', function() {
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

            it('rejects a crafted pass sent while the Pass button is disabled', function () {
                const { context } = contextRef;

                // Cobra Bubbles quests and forces Elsa to quest during player2's next turn
                context.player1.clickCard(context.cobraBubblesDedicatedOfficial);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.passAction();

                const passButton = context.player2.currentPrompt().buttons.find((button) => button.text === 'Pass');
                expect(passButton.disabled).toBeTrue();

                context.game.menuButton(context.player2Object.id, 'pass', passButton.uuid);
                context.game.continue();

                expect(context.player2).toBeActivePlayer();
                expect(context.elsaSnowQueen.exerted).toBeFalse();
            });
        });
    });
});
