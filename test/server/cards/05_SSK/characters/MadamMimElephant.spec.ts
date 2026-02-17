describe('Madam Mim - Elephant', function() {
    integration(function(contextRef) {
        describe('Madam Mim Elephant\'s ability [A LITTLE GAME] When you play this character, banish her or return another chosen character of yours to your hand.', function() {
            describe('when player plays her from hand and chooses nothing', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['madam mim_elephant'],
                            inkwell: 6
                        },
                        player2: {
                            character: ['basil_practiced detective']
                        }
                    });
                });

                it('should banish her when choosing nothing', function () {
                    const { context } = contextRef;

                    expect(context.player1.hand.length).toBeGreaterThan(0);

                    context.player1.clickCard(context.madamMimElephant);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Madam Mim',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Madam Mim');

                    // With no other characters in play, the only option is "choose nothing"; the ability resolves to banish her (ifYouDoNot)
                    expect(context.madamMimElephant).toBeInZone('discard');
                });
            });

            describe('when player plays her with another character in play and chooses nothing', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['elsa_snow queen'],
                            hand: ['madam mim_elephant'],
                            inkwell: 6
                        },
                        player2: {
                            character: ['basil_practiced detective']
                        }
                    });
                });

                it('should banish her when player clicks Choose nothing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.madamMimElephant);
                    context.player1.clickPrompt('Play Madam Mim');

                    expect(context.player1).toHaveExactPromptButtons(['Choose nothing']);
                    context.player1.clickPrompt('Choose nothing');

                    expect(context.madamMimElephant).toBeInZone('discard');
                    expect(context.elsaSnowQueen).toBeInZone('character');
                });
            });

            describe('when player plays her and selects another character to return to hand', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['elsa_snow queen'],
                            hand: ['madam mim_elephant'],
                            inkwell: 6
                        },
                        player2: {
                            character: ['basil_practiced detective']
                        }
                    });
                });

                it('should return the selected character to player\'s hand and keep Madam Mim in play', function () {
                    const { context } = contextRef;

                    const elsa = context.elsaSnowQueen;
                    expect(elsa).toBeInZone('character');
                    const handCountBefore = context.player1.hand.length;

                    context.player1.clickCard(context.madamMimElephant);
                    context.player1.clickPrompt('Play Madam Mim');

                    // Select Elsa to return to hand (cannot select Madam Mim herself)
                    expect(context.player1).toBeAbleToSelectExactly([elsa]);
                    context.player1.clickCard(elsa);

                    expect(elsa).toBeInZone('hand');
                    expect(context.madamMimElephant).toBeInZone('character');
                    expect(context.player1.hand.length).toBe(handCountBefore); // -1 Madam Mim played, +1 Elsa returned
                });
            });
        });

        describe('Madam Mim Elephant\'s ability [SNEAKY MOVE] At the start of your turn, you may move up to 2 damage counters from this character to chosen opposing character.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'madam mim_elephant', damage: 2 }]
                    },
                    player2: {
                        character: ['pluto_guard dog']  // 4 willpower so survives 2 damage
                    }
                });
            });

            it('should distribute healing at the beginning of the turn and move damage to opposing character', function () {
                const { context } = contextRef;

                expect(context.madamMimElephant.damage).toBe(2);
                expect(context.plutoGuardDog.damage).toBe(0);

                // Pass to player2's turn, then back to player1's turn to trigger "start of your turn"
                context.player1.passAction();
                context.player2.passAction();

                // At start of player1's turn: distribute healing (move up to 2 damage from Madam Mim)
                expect(context.player1).toBeAbleToSelectExactly([context.madamMimElephant]);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.madamMimElephant, 2]
                ]));

                // Then select opposing character to move damage to
                expect(context.player1).toBeAbleToSelectExactly([context.plutoGuardDog]);
                context.player1.clickCard(context.plutoGuardDog);

                expect(context.madamMimElephant.damage).toBe(0);
                expect(context.plutoGuardDog.damage).toBe(2);
            });
        });
    });
});
