describe('Thaddeus E. Klang Metallic Leader', function () {
    integration(function (contextRef) {
        describe('[MY TEETH ARE SHARPER] Whenever this character quests while at a location, you may deal 1 damage to chosen character', function () {
            describe('when questing while at a location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            location: [{ card: 'agrabah_marketplace', charactersIn: ['thaddeus e. klang_metallic leader'] }],
                            character: ['thaddeus e. klang_metallic leader']
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should deal 1 damage to chosen character when questing at a location', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.damage).toBe(0);

                    context.player1.clickCard(context.thaddeusEKlangMetallicLeader);
                    context.player1.clickPrompt('Quest');

                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.damage).toBe(1);
                    expect(context.thaddeusEKlangMetallicLeader.exerted).toBe(true);
                });

                it('should allow skipping the ability', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.thaddeusEKlangMetallicLeader);
                    context.player1.clickPrompt('Quest');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.elsaSnowQueen.damage).toBe(0);
                });
            });

            describe('when questing NOT at a location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['thaddeus e. klang_metallic leader']
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not trigger when not at a location', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.thaddeusEKlangMetallicLeader);
                    context.player1.clickPrompt('Quest');

                    // No Trigger/Pass prompt since condition (at location) is not met
                    expect(context.elsaSnowQueen.damage).toBe(0);
                    expect(context.thaddeusEKlangMetallicLeader.exerted).toBe(true);
                });
            });
        });
    });
});
