describe('Robin Hood Archery Contestant', function() {
    integration(function(contextRef) {
        describe('Robin Hood Archery Contestant\'s ability, when you play this character, if an opponent has a damaged character in play, gain 1 lore', function() {
            describe('when an opponent has a damaged character', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['robin hood_archery contestant']
                        },
                        player2: {
                            character: [{ card: 'captain hook_forceful duelist', damage: 1 }]
                        }
                    });
                });

                it('should gain 1 lore', function () {
                    const { context } = contextRef;

                    expect(context.player1.lore).toBe(0);

                    context.player1.clickCard(context.robinHoodArcheryContestant);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Robin Hood',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Robin Hood');

                    expect(context.player1.lore).toBe(1);
                    expect(context.robinHoodArcheryContestant).toBeInZone('character');
                });
            });

            describe('when an opponent has no damaged characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['robin hood_archery contestant']
                        },
                        player2: {
                            character: ['basil_practiced detective']
                        }
                    });
                });

                it('should not gain lore', function () {
                    const { context } = contextRef;

                    expect(context.player1.lore).toBe(0);

                    context.player1.clickCard(context.robinHoodArcheryContestant);
                    context.player1.clickPrompt('Play Robin Hood');

                    expect(context.player1.lore).toBe(0);
                    expect(context.robinHoodArcheryContestant).toBeInZone('character');
                });
            });

            describe('when only your characters are damaged', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['robin hood_archery contestant'],
                            character: [{ card: 'doc_bold knight', damage: 1 }]
                        },
                        player2: {
                            character: ['basil_practiced detective']
                        }
                    });
                });

                it('should not gain lore', function () {
                    const { context } = contextRef;

                    expect(context.player1.lore).toBe(0);

                    context.player1.clickCard(context.robinHoodArcheryContestant);
                    context.player1.clickPrompt('Play Robin Hood');

                    expect(context.player1.lore).toBe(0);
                    expect(context.robinHoodArcheryContestant).toBeInZone('character');
                });
            });

            describe('when an opponent has multiple damaged characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['robin hood_archery contestant']
                        },
                        player2: {
                            character: [
                                { card: 'doc_bold knight', damage: 1 },
                                { card: 'elsa_the fifth spirit', damage: 2 }
                            ]
                        }
                    });
                });

                it('should gain exactly 1 lore', function () {
                    const { context } = contextRef;

                    expect(context.player1.lore).toBe(0);

                    context.player1.clickCard(context.robinHoodArcheryContestant);
                    context.player1.clickPrompt('Play Robin Hood');

                    expect(context.player1.lore).toBe(1);
                    expect(context.robinHoodArcheryContestant).toBeInZone('character');
                });
            });
        });
    });
});
