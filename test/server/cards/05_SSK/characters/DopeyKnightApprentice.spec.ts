describe('Dopey Knight Apprentice', function () {
    integration(function (contextRef) {
        describe('[STRONGER TOGETHER] When you play this character, if you have another Knight character in play, you may deal 1 damage to chosen character or location.', function () {
            describe('when another Knight character is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['dopey_knight apprentice'],
                            character: ['doc_bold knight'],
                            inkwell: 3
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should deal 1 damage to chosen opposing character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.dopeyKnightApprentice);
                    context.player1.clickPrompt('Play Dopey');

                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.damage).toBe(1);
                });
            });

            describe('when no other Knight character is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['dopey_knight apprentice'],
                            inkwell: 3
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not trigger when no other Knight is in play', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.dopeyKnightApprentice);
                    context.player1.clickPrompt('Play Dopey');

                    expect(context.elsaSnowQueen.damage).toBe(0);
                    expect(context.dopeyKnightApprentice).toBeInZone('character');
                });
            });
        });
    });
});
