describe('Marshmallow Persistent Guardian', function () {
    integration(function (contextRef) {
        describe('[DURABLE] When banished in a challenge, you may return this card to your hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'marshmallow_persistent guardian', exerted: true }]
                    },
                    player2: {
                        // cerberus S:5 W:6 — banishes Marshmallow (W:5) and survives Marshmallow's S:5
                        character: [{ card: 'cerberus_three-headed dog', exerted: false }]
                    }
                });
            });

            it('should return to hand when player chooses Trigger', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.cerberusThreeheadedDog);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.marshmallowPersistentGuardian);

                expect(context.marshmallowPersistentGuardian).toBeInZone('discard');

                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.marshmallowPersistentGuardian).toBeInZone('hand');
            });

            it('should remain in discard when player chooses Pass', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.cerberusThreeheadedDog);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.marshmallowPersistentGuardian);

                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Pass');

                expect(context.marshmallowPersistentGuardian).toBeInZone('discard');
            });
        });
    });
});
