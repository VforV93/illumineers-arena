describe('Palace Guard Spectral Sentry', function() {
    integration(function(contextRef) {
        describe('Palace Guard Spectral Sentry\'s Vanish keyword', function() {
            describe('when Palace Guard has Vanish keyword', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['palace guard_spectral sentry']
                        },
                        player2: {
                            hand: ['fire the cannons!'],
                            inkwell: 5
                        }
                    });
                });

                it('should have the Vanish keyword', function () {
                    const { context } = contextRef;

                    expect(context.palaceGuardSpectralSentry).toBeInZone('character');
                    expect(context.palaceGuardSpectralSentry.hasSomeKeyword('vanish')).toBeTrue();
                });

                it('should be banished when targeted by an opponent\'s action', function () {
                    const { context } = contextRef;

                    // Pass player1's turn so player2 can act
                    context.player1.passAction();

                    // Player2 uses Fire the Cannons! to target Palace Guard
                    context.player2.clickCard(context.fireTheCannons);
                    expect(context.player2).toHaveEnabledPromptButtons([
                        'Play Fire the Cannons!',
                        'Cancel'
                    ]);
                    context.player2.clickPrompt('Play Fire the Cannons!');

                    // Palace Guard should be targetable
                    expect(context.player2).toBeAbleToSelectExactly([context.palaceGuardSpectralSentry]);
                    context.player2.clickCard(context.palaceGuardSpectralSentry);

                    // Palace Guard should be banished due to Vanish
                    expect(context.palaceGuardSpectralSentry).toBeInZone('discard');
                });
            });

            describe('when Palace Guard is challenged', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [{ card: 'palace guard_spectral sentry', exerted: true }]
                        },
                        player2: {
                            character: ['luisa madrigal_magically strong one']
                        }
                    });
                });

                it('should be able to be challenged (Vanish does not prevent challenges)', function () {
                    const { context } = contextRef;

                    // Pass player1's turn so player2 can act
                    context.player1.passAction();

                    // Player2 uses Luisa to challenge Palace Guard
                    context.player2.clickCard(context.luisaMadrigalMagicallyStrongOne);
                    expect(context.player2).toHaveEnabledPromptButtons([
                        'Challenge',
                        'Quest',
                        'Cancel'
                    ]);
                    context.player2.clickPrompt('Challenge');

                    // Palace Guard should be targetable for challenge
                    expect(context.player2).toBeAbleToSelectExactly([context.palaceGuardSpectralSentry]);
                    context.player2.clickCard(context.palaceGuardSpectralSentry);

                    // Palace Guard should be defeated from challenge (4 willpower vs 4 strength)
                    // Vanish should NOT trigger during challenges
                    expect(context.palaceGuardSpectralSentry).toBeInZone('discard');
                    // Luisa should survive with damage (3 willpower - 1 strength = 2 damage taken)
                    expect(context.luisaMadrigalMagicallyStrongOne).toBeInZone('character');
                    expect(context.luisaMadrigalMagicallyStrongOne.damage).toBe(1);
                });
            });

            describe('when player1 uses own action on Palace Guard', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['palace guard_spectral sentry', 'elsa_snow queen'],
                            hand: ['fire the cannons!'],
                            inkwell: 5
                        }
                    });
                });

                it('should not trigger Vanish when player1 targets their own Palace Guard', function () {
                    const { context } = contextRef;

                    // Player1 uses Fire the Cannons! on their own Palace Guard
                    context.player1.clickCard(context.fireTheCannons);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Fire the Cannons!',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Fire the Cannons!');

                    // Should be able to target Palace Guard and Elsa (own characters)
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.palaceGuardSpectralSentry,
                        context.elsaSnowQueen
                    ]);
                    context.player1.clickCard(context.palaceGuardSpectralSentry);

                    // Vanish should NOT trigger when player targets their own character
                    // Palace Guard should take 2 damage and remain in play
                    expect(context.palaceGuardSpectralSentry).toBeInZone('character');
                    expect(context.palaceGuardSpectralSentry.damage).toBe(2);
                });
            });
        });
    });
});

