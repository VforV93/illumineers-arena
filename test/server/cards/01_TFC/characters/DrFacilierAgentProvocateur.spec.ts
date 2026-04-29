describe('Dr Facilier Agent Provocateur', function () {
    integration(function (contextRef) {
        describe('[INTO THE SHADOWS] Whenever one of your other characters is banished in a challenge, you may return that card to your hand', function () {
            describe('when one of Dr. Facilier\'s ally characters is banished', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                'dr. facilier_agent provocateur',
                                { card: 'elsa_snow queen', exerted: true }
                            ]
                        },
                        player2: {
                            // yzma S:4 > elsa W:3 → banishes elsa
                            character: ['yzma_scary beyond all reason']
                        }
                    });
                });

                it('should return the banished character to hand when Trigger is chosen', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                    context.player2.clickPrompt('Challenge');
                    context.player2.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen).toBeInZone('discard');

                    expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                    context.player1.clickPrompt('Trigger');

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                });

                it('should leave banished character in discard when Pass is chosen', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                    context.player2.clickPrompt('Challenge');
                    context.player2.clickCard(context.elsaSnowQueen);

                    expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                    context.player1.clickPrompt('Pass');

                    expect(context.elsaSnowQueen).toBeInZone('discard');
                });
            });

            describe('when Dr. Facilier himself is banished', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            // dr. facilier W:5; cerberus S:5 = W:5 → banishes DrFacilier
                            character: [{ card: 'dr. facilier_agent provocateur', exerted: true }]
                        },
                        player2: {
                            // cerberus S:5 >= DrFacilier W:5 → banishes
                            character: ['cerberus_three-headed dog']
                        }
                    });
                });

                it('should NOT trigger when Dr. Facilier himself is banished', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.cerberusThreeheadedDog);
                    context.player2.clickPrompt('Challenge');
                    context.player2.clickCard(context.drFacilierAgentProvocateur);

                    expect(context.drFacilierAgentProvocateur).toBeInZone('discard');
                    expect(context.player1).not.toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                });
            });
        });
    });
});
