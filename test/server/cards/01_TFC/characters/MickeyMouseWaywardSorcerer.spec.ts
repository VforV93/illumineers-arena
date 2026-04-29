describe('Mickey Mouse Wayward Sorcerer', function () {
    integration(function (contextRef) {
        describe('[ANIMATE BROOM] You pay 1 less to play Broom characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mickey mouse_wayward sorcerer'],
                        hand: ['magic broom_lively sweeper'],
                        inkwell: 2, // Broom costs 3, reduction makes it 2
                    },
                    player2: {}
                });
            });

            it('should allow playing a Broom character for 1 less ink', function () {
                const { context } = contextRef;

                // magic broom_lively sweeper costs 3, with Mickey's reduction it costs 2
                // inkwell is set to 2, so this should succeed
                context.player1.clickCard(context.magicBroomLivelySweeper);
                context.player1.clickPrompt('Play Magic Broom');

                expect(context.magicBroomLivelySweeper).toBeInZone('character');
            });
        });

        describe('[CEASELESS WORKER] Whenever one of your Broom characters is banished in a challenge, you may return it to hand', function () {
            describe('when a Broom character is banished in a challenge', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                'mickey mouse_wayward sorcerer',
                                { card: 'magic broom_bucket brigade', exerted: true }
                            ]
                        },
                        player2: {
                            // yzma S:4 W:4 — banishes Broom (W:2) and survives (4-2=2 damage)
                            character: [{ card: 'yzma_scary beyond all reason', exerted: false }]
                        }
                    });
                });

                it('should return Broom character to hand when Trigger is chosen', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                    context.player2.clickPrompt('Challenge');
                    context.player2.clickCard(context.magicBroomBucketBrigade);

                    expect(context.magicBroomBucketBrigade).toBeInZone('discard');

                    expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                    context.player1.clickPrompt('Trigger');

                    expect(context.magicBroomBucketBrigade).toBeInZone('hand');
                });

                it('should leave Broom character in discard when Pass is chosen', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                    context.player2.clickPrompt('Challenge');
                    context.player2.clickCard(context.magicBroomBucketBrigade);

                    expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                    context.player1.clickPrompt('Pass');

                    expect(context.magicBroomBucketBrigade).toBeInZone('discard');
                });
            });

            describe('when a non-Broom character is banished in a challenge', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                'mickey mouse_wayward sorcerer',
                                { card: 'elsa_snow queen', exerted: true }
                            ]
                        },
                        player2: {
                            character: [{ card: 'yzma_scary beyond all reason', exerted: false }]
                        }
                    });
                });

                it('should NOT trigger when a non-Broom character is banished', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                    context.player2.clickPrompt('Challenge');
                    context.player2.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen).toBeInZone('discard');

                    expect(context.player1).not.toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                });
            });
        });
    });
});
