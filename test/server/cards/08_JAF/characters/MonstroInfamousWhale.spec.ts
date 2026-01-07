describe('Monstro Infamous Whale', function() {
    integration(function(contextRef) {
        describe('Monstro\'s [FULL BREACH] ability - Choose and discard a card — Ready this character. He can\'t quest for the rest of this turn.', function() {
            describe('when Monstro is exerted and player has cards in hand', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                { card: 'monstro_infamous whale', exerted: true }
                            ],
                            hand: ['basil_practiced detective', 'doc_bold knight']
                        },
                        player2: {
                            character: [{ card: 'elsa_snow queen', exerted: true }]
                        }
                    });
                });

                it('should ready Monstro when the ability is used and discard a card', function () {
                    const { context } = contextRef;

                    // Monstro should start exerted
                    expect(context.monstroInfamousWhale.exerted).toBe(true);

                    // Activate Monstro's ability
                    context.player1.clickCard(context.monstroInfamousWhale);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        '[FULL BREACH] Choose and discard a card — Ready this character. He can\'t quest for the rest of this turn.',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('[FULL BREACH] Choose and discard a card — Ready this character. He can\'t quest for the rest of this turn.');

                    // Should prompt to discard a card
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.basilPracticedDetective,
                        context.docBoldKnight
                    ]);
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Monstro should now be ready
                    expect(context.monstroInfamousWhale.exerted).toBe(false);
                    // Basil should be in discard
                    expect(context.basilPracticedDetective).toBeInZone('discard');
                });

                it('should prevent Monstro from questing after using the ability', function () {
                    const { context } = contextRef;

                    // Activate Monstro's ability
                    context.player1.clickCard(context.monstroInfamousWhale);
                    context.player1.clickPrompt('[FULL BREACH] Choose and discard a card — Ready this character. He can\'t quest for the rest of this turn.');
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Monstro should be ready
                    expect(context.monstroInfamousWhale.exerted).toBe(false);

                    // Try to use Monstro - should not be able to quest
                    context.player1.clickCard(context.monstroInfamousWhale);
                    expect(context.player1).not.toHaveEnabledPromptButtons([
                        'Quest'
                    ]);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Challenge',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Cancel');
                });

                it('should still allow Monstro to challenge after using the ability', function () {
                    const { context } = contextRef;

                    // Activate Monstro's ability
                    context.player1.clickCard(context.monstroInfamousWhale);
                    context.player1.clickPrompt('[FULL BREACH] Choose and discard a card — Ready this character. He can\'t quest for the rest of this turn.');
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Monstro should be ready
                    expect(context.monstroInfamousWhale.exerted).toBe(false);

                    // Monstro should be able to challenge
                    context.player1.clickCard(context.monstroInfamousWhale);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Challenge',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Challenge');
                    expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                    context.player1.clickCard(context.elsaSnowQueen);

                    // Challenge should resolve (Monstro 6 strength vs Elsa 3 willpower - Elsa is defeated, Monstro takes 2 damage from Elsa's 2 strength)
                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.monstroInfamousWhale).toBeInZone('character');
                    expect(context.monstroInfamousWhale.damage).toBe(2);
                });
            });

            describe('when Monstro is already ready', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['monstro_infamous whale'],
                            hand: ['basil_practiced detective', 'doc_bold knight']
                        },
                        player2: {
                            character: []
                        }
                    });
                });

                it('should still allow using the ability even when already ready', function () {
                    const { context } = contextRef;

                    // Monstro should start ready
                    expect(context.monstroInfamousWhale.exerted).toBe(false);

                    // Activate Monstro's ability
                    context.player1.clickCard(context.monstroInfamousWhale);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        '[FULL BREACH] Choose and discard a card — Ready this character. He can\'t quest for the rest of this turn.',
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('[FULL BREACH] Choose and discard a card — Ready this character. He can\'t quest for the rest of this turn.');

                    // Should prompt to discard a card
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Monstro should still be ready
                    expect(context.monstroInfamousWhale.exerted).toBe(false);
                    // Basil should be in discard
                    expect(context.basilPracticedDetective).toBeInZone('discard');

                    // Should not be able to quest
                    context.player1.clickCard(context.monstroInfamousWhale);
                    expect(context.player1).not.toHaveEnabledPromptButtons([
                        'Quest'
                    ]);
                });
            });

            describe('when player has no cards in hand', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                'monstro_infamous whale'
                            ],
                            hand: []
                        },
                        player2: {
                            character: []
                        }
                    });
                });

                it('should not allow activating the ability with no cards to discard', function () {
                    const { context } = contextRef;

                    // Monstro should be ready
                    expect(context.monstroInfamousWhale.exerted).toBe(false);

                    // Try to activate Monstro's ability - it shouldn't be available since there are no cards to discard
                    context.player1.clickCard(context.monstroInfamousWhale);
                    expect(context.player1).not.toHaveEnabledPromptButtons([
                        '[FULL BREACH] Choose and discard a card — Ready this character. He can\'t quest for the rest of this turn.'
                    ]);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Quest',
                        'Cancel'
                    ]);
                });
            });

            describe('when effect expires on next turn', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                { card: 'monstro_infamous whale', exerted: true }
                            ],
                            hand: ['basil_practiced detective']
                        },
                        player2: {
                            character: []
                        }
                    });
                });

                it('should allow Monstro to quest normally on the next turn', function () {
                    const { context } = contextRef;

                    // Activate Monstro's ability
                    context.player1.clickCard(context.monstroInfamousWhale);
                    context.player1.clickPrompt('[FULL BREACH] Choose and discard a card — Ready this character. He can\'t quest for the rest of this turn.');
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Pass turn
                    context.player1.passAction();
                    context.player2.passAction();

                    // On player1's next turn, Monstro should be able to quest normally
                    context.player1.clickCard(context.monstroInfamousWhale);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        '[FULL BREACH] Choose and discard a card — Ready this character. He can\'t quest for the rest of this turn.',
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Quest');

                    // Quest should succeed
                    expect(context.monstroInfamousWhale.exerted).toBe(true);
                });
            });
        });
    });
});

