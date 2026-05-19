/* global undoIntegration, undoIt, rollback */

describe('Undo smoke test', function () {
    undoIntegration(function (contextRef) {
        describe('takeManualSnapshot', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    }
                });
            });

            it('returns a non-negative snapshot id when undo is enabled', function () {
                const { context } = contextRef;
                const snapshotId = context.game.takeManualSnapshot(context.player1Object);
                expect(snapshotId).not.toBe(-1);
                expect(typeof snapshotId).toBe('number');
            });
        });

        describe('Robin Hood Archery Contestant — triggered ability rollback', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['robin hood_archery contestant'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'captain hook_forceful duelist', damage: 1 }]
                    }
                });
            });

            undoIt('When-Played lore gain rolls back via undoIt', function () {
                const { context } = contextRef;
                expect(context.player1.lore).toBe(0);
                context.player1.clickCard(context.robinHoodArcheryContestant);
                context.player1.clickPrompt('Play Robin Hood');
                expect(context.player1.lore).toBe(1);
                expect(context.robinHoodArcheryContestant).toBeInZone('character');
            });

            it('quickRollback restores lore to 0 after the When-Played ability resolved', function () {
                const { context } = contextRef;
                expect(context.player1.lore).toBe(0);

                context.player1.clickCard(context.robinHoodArcheryContestant);
                context.player1.clickPrompt('Play Robin Hood');
                expect(context.player1.lore).toBe(1);

                contextRef.snapshot.quickRollback(context.player1Object.id);

                expect(context.player1.lore).toBe(0);
                expect(context.robinHoodArcheryContestant).toBeInZone('hand');
            });
        });

        describe('rollback()', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    }
                });
            });

            it('plays a card in undo mode (sanity check, no rollback)', function () {
                const { context } = contextRef;

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');
            });

            it('restores hand state after playing a card', function () {
                const { context } = contextRef;

                rollback(contextRef, () => {
                    // Pre-action: card in hand
                    expect(context.captainHookForcefulDuelist).toBeInZone('hand');

                    // Action: play the card
                    context.player1.clickCard(context.captainHookForcefulDuelist);
                    context.player1.clickPrompt('Play Captain Hook');

                    // Post-action: card on the board
                    expect(context.captainHookForcefulDuelist).toBeInZone('character');
                });
            });

            undoIt('runs the assertion, rolls back via undoIt, and re-runs cleanly', function () {
                const { context } = contextRef;

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                expect(context.captainHookForcefulDuelist).toBeInZone('character');
            });

            it('post-rollback: card is back in hand and currentPhase is Action', function () {
                const { context } = contextRef;
                const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                // Move card out of hand by playing it
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Rollback
                contextRef.snapshot.rollbackToSnapshot({
                    type: 'manual',
                    playerId: context.player1Object.id,
                    snapshotId
                });

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.game.currentPhase).toBe('action');
                expect(context.player1Object.passedActionPhase).toBe(false);
                expect(context.player1Object.numInkableCards).toBe(1);
            });
        });
    });
});
