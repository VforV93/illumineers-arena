describe('Gaston Pure Paragon', function () {
    integration(function (contextRef) {
        describe('[A MAN AMONG MEN!] For each damaged character you have in play, you pay 2 less to play this character.', function () {
            describe('when no damaged characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['gaston_pure paragon'],
                            inkwell: 9
                        }
                    });
                });

                it('should be playable at full cost (9 ink) with no damaged characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.gastonPureParagon);
                    context.player1.clickPrompt('Play Gaston');

                    expect(context.gastonPureParagon).toBeInZone('character');
                });
            });

            describe('when damaged characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['gaston_pure paragon'],
                            character: [
                                { card: 'captain hook_forceful duelist', damage: 1 },
                                { card: 'elsa_snow queen', damage: 2 }
                            ],
                            inkwell: 5
                        }
                    });
                });

                it('should reduce cost by 2 per damaged character (2 chars = 4 less, 9-4=5 ink needed)', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.gastonPureParagon);
                    context.player1.clickPrompt('Play Gaston');

                    expect(context.gastonPureParagon).toBeInZone('character');
                });
            });
        });

        describe('[Rush] This character can challenge the turn they are played.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['gaston_pure paragon'],
                        character: [
                            { card: 'captain hook_forceful duelist', damage: 1 },
                            { card: 'elsa_snow queen', damage: 1 },
                            { card: 'doc_bold knight', damage: 1 },
                            { card: 'ariel_adventurous collector', damage: 1 }
                        ],
                        inkwell: 1
                    },
                    player2: {
                        character: [{ card: 'yzma_scary beyond all reason', exerted: true }]
                    }
                });
            });

            it('should be able to challenge the turn it is played', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.gastonPureParagon);
                context.player1.clickPrompt('Play Gaston');

                expect(context.gastonPureParagon).toBeInZone('character');

                context.player1.clickCard(context.gastonPureParagon);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                expect(context.yzmaScaryBeyondAllReason).toBeInZone('discard');
            });
        });
    });
});
