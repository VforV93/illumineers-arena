describe('Gosalyn Mallard The Quiverwing Quack', function () {
    integration(function (contextRef) {
        describe('[Heroic Intervention] - readies a cost 2 or less character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['gosalyn mallard_the quiverwing quack'],
                        // hamm: cost=2 — within range; exerted to test ready
                        character: [{ card: 'hamm_piggy bank', exerted: true }],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should ready the chosen cost-2 character', function () {
                const { context } = contextRef;

                expect(context.hammPiggyBank.exerted).toBeTrue();

                context.player1.clickCard(context.gosalynMallardTheQuiverwingQuack);
                context.player1.clickPrompt('Play Gosalyn Mallard');

                // Trigger optional ability
                context.player1.clickPrompt('Trigger');

                // Select Hamm to ready
                context.player1.clickCard(context.hammPiggyBank);

                expect(context.hammPiggyBank.exerted).toBeFalse();
            });

            it('should prevent the readied character from questing this turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.gosalynMallardTheQuiverwingQuack);
                context.player1.clickPrompt('Play Gosalyn Mallard');

                context.player1.clickPrompt('Trigger');
                context.player1.clickCard(context.hammPiggyBank);

                // Hamm is ready but can't quest this turn
                context.player1.clickCard(context.hammPiggyBank);
                expect(context.player1).not.toHaveEnabledPromptButton('Quest');
            });

            it('should prevent the readied character from challenging this turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.gosalynMallardTheQuiverwingQuack);
                context.player1.clickPrompt('Play Gosalyn Mallard');

                context.player1.clickPrompt('Trigger');
                context.player1.clickCard(context.hammPiggyBank);

                // Hamm is ready but can't challenge this turn
                context.player1.clickCard(context.hammPiggyBank);
                expect(context.player1).not.toHaveEnabledPromptButton('Challenge');
            });
        });

        describe('[Heroic Intervention] - passing does not ready anyone', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['gosalyn mallard_the quiverwing quack'],
                        character: [{ card: 'hamm_piggy bank', exerted: true }],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should not ready anyone when ability is passed', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.gosalynMallardTheQuiverwingQuack);
                context.player1.clickPrompt('Play Gosalyn Mallard');

                context.player1.clickPrompt('Pass');

                expect(context.hammPiggyBank.exerted).toBeTrue();
            });
        });
    });
});
