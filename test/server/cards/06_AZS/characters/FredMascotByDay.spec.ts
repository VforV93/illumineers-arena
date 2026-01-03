describe('Fred Mascot By Day', function() {
    integration(function(contextRef) {
        describe('Fred Mascot By Day\'s ability, [HOW COOL IS THAT] Whenever this character is challenged, gain 2 lore.', function() {
            describe('when Fred is challenged', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['fred_mascot by day']
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should gain 2 lore when Fred is challenged', function () {
                    const { context } = contextRef;

                    const fred = context.fredMascotByDay;
                    const initialLore = context.player1.lore;

                    // Verify Fred starts in play
                    expect(fred).toBeInZone('character');

                    // Quest with Fred to exert him (so he can be challenged)
                    context.player1.clickCard(fred);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Quest');
                    expect(fred.exerted).toBe(true);

                    // Fred gains 1 lore from questing
                    const loreAfterQuest = context.player1.lore;
                    expect(loreAfterQuest).toBe(initialLore + 1);

                    // Pass player1's turn so player2 can act
                    context.player1.passAction();

                    // Player2 uses Elsa to challenge Fred
                    context.player2.clickCard(context.elsaSnowQueen);
                    expect(context.player2).toHaveEnabledPromptButtons([
                        'Challenge',
                        'Quest',
                        'Cancel'
                    ]);
                    context.player2.clickPrompt('Challenge');
                    expect(context.player2).toBeAbleToSelectExactly([fred]);
                    context.player2.clickCard(fred);

                    // Verify that player1 gained 2 additional lore from Fred's ability (total: 1 from quest + 2 from ability = 3)
                    expect(context.player1.lore).toBe(loreAfterQuest + 2);
                });

                it('should not gain lore when Fred is not challenged', function () {
                    const { context } = contextRef;

                    const fred = context.fredMascotByDay;
                    const initialLore = context.player1.lore;

                    // Just quest with Fred without being challenged
                    context.player1.clickCard(fred);
                    context.player1.clickPrompt('Quest');
                    expect(fred.exerted).toBe(true);

                    // Fred gains 1 lore from questing
                    const loreAfterQuest = context.player1.lore;
                    expect(loreAfterQuest).toBe(initialLore + 1);

                    // Pass player1's turn
                    context.player1.passAction();

                    // Player2 quests with Elsa instead of attacking Fred
                    context.player2.clickCard(context.elsaSnowQueen);
                    context.player2.clickPrompt('Quest');

                    // Verify that player1 only gained lore from questing, not from Fred's ability (no additional lore)
                    expect(context.player1.lore).toBe(loreAfterQuest);
                });
            });

            describe('when Fred is the one challenging', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['fred_mascot by day']
                        },
                        player2: {
                            character: [{ card: 'basil_practiced detective', exerted: true }]
                        }
                    });
                });

                it('should not gain lore when Fred challenges another character', function () {
                    const { context } = contextRef;

                    const fred = context.fredMascotByDay;
                    const initialLore = context.player1.lore;

                    // Verify Fred starts in play
                    expect(fred).toBeInZone('character');

                    // Player1 uses Fred to challenge Basil (Fred is the challenger, not the challenged)
                    context.player1.clickCard(fred);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Challenge',
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Challenge');
                    expect(context.player1).toBeAbleToSelectExactly([context.basilPracticedDetective]);
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Verify that player1 did NOT gain lore from Fred's ability (ability only triggers when Fred is challenged, not when he challenges)
                    expect(context.player1.lore).toBe(initialLore);
                });
            });
        });
    });
});

