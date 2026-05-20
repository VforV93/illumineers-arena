/* global undoIntegration */

import { QuickUndoAvailableState } from '../../../server/game/core/snapshot/SnapshotInterfaces';

describe('Game-state payload — undo fields (PR L.3)', function () {
    undoIntegration(function (contextRef) {
        describe('Game.getState() includes undoEnabled', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    }
                });
            });

            it('emits undoEnabled: true when undo is active', function () {
                const { context } = contextRef;
                const state = context.game.getState(context.player1Object.id);
                expect(state.undoEnabled).toBe(true);
            });
        });

        describe('Player.getStateSummary() includes snapshotData', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    }
                });
            });

            it('snapshotData contains all required keys at game start', function () {
                const { context } = contextRef;
                // The harness pre-seeds a start-of-game snapshot, so snapshotData is populated immediately.
                const summary = context.player1Object.getStateSummary(context.player1Object);

                expect(summary.snapshotData).toBeDefined();
                expect(typeof summary.snapshotData.startOfCurrentAction).toBe('boolean');
                expect(typeof summary.snapshotData.actionSnapshots).toBe('number');
                expect(typeof summary.snapshotData.actionPhaseSnapshots).toBe('number');
                expect(typeof summary.snapshotData.readyPhaseSnapshots).toBe('number');
                expect(summary.snapshotData.quickSnapshotAvailable).toBeDefined();
            });

            it('canUndo is true at game start (harness pre-seeds an action snapshot)', function () {
                const { context } = contextRef;
                const summary = context.player1Object.getStateSummary(context.player1Object);
                expect(summary.canUndo).toBe(true);
            });

            it('startOfCurrentAction is true for the active player after playing a card', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                const summary = context.player1Object.getStateSummary(context.player1Object);
                // After taking an action the active player holds the "start of current action" snapshot.
                expect(summary.snapshotData.startOfCurrentAction).toBe(true);
                expect(summary.snapshotData.quickSnapshotAvailable).toBe(QuickUndoAvailableState.FreeUndoAvailable);
            });
        });
    });
});
