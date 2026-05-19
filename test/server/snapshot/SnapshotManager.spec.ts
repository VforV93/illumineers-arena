import { PhaseName, SnapshotType } from '../../../server/game/core/Constants';
import {
    RollbackEntryPointType,
    RollbackRoundEntryPoint,
    SnapshotTimepoint,
} from '../../../server/game/core/snapshot/SnapshotInterfaces';
import { SnapshotManager, UndoMode } from '../../../server/game/core/snapshot/SnapshotManager';

declare const integration: (fn: (contextRef: any) => void) => void;

describe('SnapshotManager', function () {
    integration(function (contextRef) {
        beforeEach(function () {
            return contextRef.setupTestAsync({
                phase: 'action',
                player1: { lore: 3, inkwell: 4 },
                player2: { lore: 2 }
            });
        });

        it('exposes gameObjectManager forwarder and starts with no current snapshot', function () {
            const { context } = contextRef;
            const mgr = new SnapshotManager(context.game, UndoMode.Disabled);

            expect(mgr.gameObjectManager).toBeDefined();
            expect(mgr.currentSnapshotId).toBeNull();
            expect(mgr.undoMode).toBe(UndoMode.Disabled);
        });

        it('moveToNextTimepoint short-circuits when undo is disabled', function () {
            const { context } = contextRef;
            const mgr = new SnapshotManager(context.game, UndoMode.Disabled);

            mgr.moveToNextTimepoint(SnapshotTimepoint.Action);
            expect(mgr.currentSnapshotId).toBeNull();
        });

        it('moveToNextTimepoint creates snapshots and increments id when undo is Free', function () {
            const { context } = contextRef;
            const mgr = new SnapshotManager(context.game, UndoMode.Free);

            mgr.moveToNextTimepoint(SnapshotTimepoint.Action);
            expect(mgr.currentSnapshotId).toBe(0);
            mgr.moveToNextTimepoint(SnapshotTimepoint.Action);
            expect(mgr.currentSnapshotId).toBe(1);
        });

        it('takeSnapshot(Action) registers an action snapshot per player', function () {
            const { context } = contextRef;
            const mgr = new SnapshotManager(context.game, UndoMode.Free);

            mgr.moveToNextTimepoint(SnapshotTimepoint.Action);
            const playerId = context.player1.player.id;

            const snapshotId = mgr.takeSnapshot({ type: SnapshotType.Action, playerId });
            expect(snapshotId).toBe(0);
            expect(mgr.countAvailableActionSnapshots(playerId)).toBe(1);
            expect(mgr.countAvailableActionSnapshots(context.player2.player.id)).toBe(0);
        });

        it('takeSnapshot(Manual) registers a manual snapshot per player', function () {
            const { context } = contextRef;
            const mgr = new SnapshotManager(context.game, UndoMode.Free);

            mgr.moveToNextTimepoint(SnapshotTimepoint.Action);
            const playerId = context.player1.player.id;

            const snapshotId = mgr.takeSnapshot({ type: SnapshotType.Manual, playerId });
            expect(snapshotId).toBe(0);
            expect(mgr.countAvailableManualSnapshots(playerId)).toBe(1);
        });

        it('rollbackTo(Action) restores game.state and reports WithinActionPhase entry point', function () {
            const { context } = contextRef;
            // NOTE: PR 31.1's SnapshotManager owns its OWN private GameStateManager (per forceteki design).
            // Until PR 31.3 wires `game.gameObjectManager` to forward to the manager's registrar, the
            // manager's view of live GOs is empty — only `game.state` round-trips via this path. Full
            // GO-state restoration is already covered by `SnapshotRoundTrip.spec.ts`.
            const mgr = new SnapshotManager(context.game, UndoMode.Free);

            mgr.moveToNextTimepoint(SnapshotTimepoint.Action);
            const playerId = context.player1.player.id;
            mgr.takeSnapshot({ type: SnapshotType.Action, playerId });

            const preActionNumber = context.game.state.actionNumber;
            context.game.state.actionNumber = preActionNumber + 7;
            expect(context.game.state.actionNumber).toBe(preActionNumber + 7);

            const result = mgr.rollbackTo({ type: SnapshotType.Action, playerId, actionOffset: 0 });
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.entryPoint.type).toBe(RollbackEntryPointType.Round);
                expect(result.entryPoint.entryPoint).toBe(RollbackRoundEntryPoint.WithinActionPhase);
                expect(result.rolledPastGameEnd).toBe(false);
            }
            expect(context.game.state.actionNumber).toBe(preActionNumber);
        });

        it('rollbackTo with UndoMode.Disabled returns success: false', function () {
            const { context } = contextRef;
            const mgr = new SnapshotManager(context.game, UndoMode.Disabled);

            const result = mgr.rollbackTo({
                type: SnapshotType.Action,
                playerId: context.player1.player.id,
                actionOffset: 0
            });
            expect(result.success).toBe(false);
        });

        it('clearAllSnapshots empties every container', function () {
            const { context } = contextRef;
            const mgr = new SnapshotManager(context.game, UndoMode.Free);

            mgr.moveToNextTimepoint(SnapshotTimepoint.Action);
            const playerId = context.player1.player.id;
            mgr.takeSnapshot({ type: SnapshotType.Action, playerId });
            mgr.takeSnapshot({ type: SnapshotType.Manual, playerId });
            mgr.takeSnapshot({ type: SnapshotType.Phase, phaseName: PhaseName.Action });

            expect(mgr.countAvailableActionSnapshots(playerId)).toBe(1);
            expect(mgr.countAvailableManualSnapshots(playerId)).toBe(1);
            expect(mgr.countAvailablePhaseSnapshots(PhaseName.Action)).toBe(1);

            mgr.clearAllSnapshots();
            expect(mgr.countAvailableActionSnapshots(playerId)).toBe(0);
            expect(mgr.countAvailableManualSnapshots(playerId)).toBe(0);
            expect(mgr.countAvailablePhaseSnapshots(PhaseName.Action)).toBe(0);
            expect(mgr.currentSnapshotId).toBeNull();
        });
    });
});
