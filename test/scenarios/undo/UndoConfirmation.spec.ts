/* global undoIntegration */

import { PhaseName } from '../../../server/game/core/Constants';
import { QuickUndoAvailableState } from '../../../server/game/core/snapshot/SnapshotInterfaces';

describe('Undo confirmation', function () {
    undoIntegration(function (contextRef) {
        describe('Request mode (enableConfirmationToUndo)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist', 'doc_bold knight'],
                        inkwell: 5
                    },
                    enableConfirmationToUndo: true
                });
            });

            it('hasAvailableQuickSnapshot reports FreeUndoAvailable for the active player on their first action', function () {
                const { context } = contextRef;

                // Player1 plays Captain Hook
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                // Active player's own quick rollback doesn't require confirmation
                expect(context.game.hasAvailableQuickSnapshot(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.FreeUndoAvailable);
            });

            it('quickRollbackRequiresConfirmation returns true after the free undo limit is reached', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                // First quick rollback consumes the free undo (PerGameUndoLimit(1) under Request mode)
                contextRef.snapshot.quickRollback(context.player1Object.id);
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');

                // Replay the action to land on a fresh snapshot
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                // Now the limit is reached — confirmation is required
                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeTrue();
                expect(context.game.hasAvailableQuickSnapshot(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.RequestUndoAvailable);
            });

            it('rollback request that requires confirmation queues an UndoConfirmationPrompt', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                // Burn the free undo
                contextRef.snapshot.quickRollback(context.player1Object.id);

                // Play again so there's another snapshot to roll back to
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                // Request rollback now needs opponent approval
                const requested = context.game.rollbackToSnapshot(context.player1Object.id, {
                    type: 'quick',
                    playerId: context.player1Object.id
                });
                context.game.continue();

                // The request was queued (not executed) — return value is true means "queued" or "applied".
                // The card is still on the board because the prompt is awaiting opponent input.
                expect(requested).toBeTrue();
                expect(context.game.undoConfirmationOpen).toBeTrue();
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Opponent allows
                context.player2.clickPrompt('Allow');
                context.game.continue();

                expect(context.game.undoConfirmationOpen).toBeFalse();
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.game.currentPhase).toBe(PhaseName.Action);
            });

            it('Deny on the confirmation prompt leaves the action in place', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                contextRef.snapshot.quickRollback(context.player1Object.id);

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                context.game.rollbackToSnapshot(context.player1Object.id, {
                    type: 'quick',
                    playerId: context.player1Object.id
                });
                context.game.continue();

                context.player2.clickPrompt('Deny');
                context.game.continue();

                expect(context.game.undoConfirmationOpen).toBeFalse();
                expect(context.captainHookForcefulDuelist).toBeInZone('character');
            });
        });
    });
});
