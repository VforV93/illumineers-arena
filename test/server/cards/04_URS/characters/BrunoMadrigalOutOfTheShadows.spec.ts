describe('Bruno Madrigal Out of the Shadows', function () {
    integration(function (contextRef) {
        describe('[IT WAS YOUR VISION] When you play this character, chosen character gains "When this character is banished in a challenge, you may return this card to your hand" this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['bruno madrigal_out of the shadows'],
                        // Elsa S:2, W:3; challenges Yzma (exerted, S:4) → Elsa takes 4 damage ≥ W:3 → banished
                        character: ['elsa_snow queen'],
                        inkwell: 5  // Bruno costs 5
                    },
                    player2: {
                        // Yzma S:4, W:4; Elsa S:2 < W:4 → yzma not banished; Yzma exerted so can be challenged
                        character: [{ card: 'yzma_scary beyond all reason', exerted: true }]
                    }
                });
            });

            it('should return chosen character to hand when banished in a challenge and Trigger chosen', function () {
                const { context } = contextRef;

                // Play Bruno → choose Elsa to gain the ability
                context.player1.clickCard(context.brunoMadrigalOutOfTheShadows);
                context.player1.clickPrompt('Play Bruno Madrigal');
                context.player1.clickCard(context.elsaSnowQueen);

                // Player1 challenges with Elsa (the character with the ability) against exerted Yzma
                // Yzma S:4 ≥ Elsa W:3 → Elsa banished in challenge → optional trigger fires
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                // Optional trigger fires: Trigger/Pass
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.elsaSnowQueen).toBeInZone('hand');
            });

            it('should leave banished character in discard when Pass chosen', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.brunoMadrigalOutOfTheShadows);
                context.player1.clickPrompt('Play Bruno Madrigal');
                context.player1.clickCard(context.elsaSnowQueen);

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                context.player1.clickPrompt('Pass');

                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });
    });
});
