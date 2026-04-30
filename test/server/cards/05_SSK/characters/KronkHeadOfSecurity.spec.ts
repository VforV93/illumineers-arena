describe('Kronk Head of Security', function () {
    integration(function (contextRef) {
        describe('[ARE YOU ON THE LIST?] During your turn, whenever this character banishes another character in a challenge, you may play a character with cost 5 or less for free.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['kronk_head of security'],
                        hand: ['flounder_voice of reason'],
                        inkwell: 10
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should allow playing a character with cost 5 or less for free after banishing in a challenge', function () {
                const { context } = contextRef;

                // Kronk challenges and banishes Elsa
                context.player1.clickCard(context.kronkHeadOfSecurity);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // ARE YOU ON THE LIST? triggers: play flounder for free
                expect(context.player1).toBeAbleToSelectExactly([context.flounderVoiceOfReason]);
                context.player1.clickCard(context.flounderVoiceOfReason);

                expect(context.flounderVoiceOfReason).toBeInZone('character');
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });

            it('should allow choosing nothing after banishing in a challenge', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.kronkHeadOfSecurity);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                expect(context.flounderVoiceOfReason).toBeInZone('hand');
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });
    });
});
