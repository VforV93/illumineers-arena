import { SnapshotFactory } from '../../../server/game/core/snapshot/SnapshotFactory';
import { SnapshotTimepoint } from '../../../server/game/core/snapshot/SnapshotInterfaces';

declare const integration: (fn: (contextRef: any) => void) => void;

describe('Snapshot round trip', function () {
    integration(function (contextRef) {
        describe('SnapshotFactory + GameStateManager.rollbackToSnapshot', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: { lore: 3, inkwell: 4 },
                    player2: { lore: 2 }
                });
            });

            it('restores game.state and player lore after rollback', function () {
                const { context } = contextRef;
                const game = context.game;
                const factory = new SnapshotFactory(game, game.gameObjectManager);

                const preActionNumber: number = game.state.actionNumber;
                const preLoreP1: number = context.player1.lore;
                const preLoreP2: number = context.player2.lore;

                factory.createSnapshotForCurrentTimepoint(SnapshotTimepoint.Action);
                const snapshot = factory.getCurrentSnapshotForTest();
                expect(snapshot).not.toBeNull();
                // if (snapshot == null) {
                //     return;
                // }
                expect(snapshot.id).toBe(0);
                expect(snapshot.actionNumber).toBe(preActionNumber);
                expect(snapshot.roundNumber).toBe(game.state.roundNumber);

                game.state.actionNumber = preActionNumber + 42;
                context.player1.player.addLore(7);
                context.player2.player.addLore(5);
                expect(game.state.actionNumber).toBe(preActionNumber + 42);
                expect(context.player1.lore).toBe(preLoreP1 + 7);
                expect(context.player2.lore).toBe(preLoreP2 + 5);

                const success = game.gameObjectManager.rollbackToSnapshot(snapshot);
                expect(success).toBe(true);

                expect(game.state.actionNumber).toBe(preActionNumber);
                expect(context.player1.lore).toBe(preLoreP1);
                expect(context.player2.lore).toBe(preLoreP2);
            });

            it('clearNewerSnapshots fans out to registered containers', function () {
                const { context } = contextRef;
                const game = context.game;
                const factory = new SnapshotFactory(game, game.gameObjectManager);

                const map = factory.createSnapshotMap<string>();
                factory.createSnapshotForCurrentTimepoint(SnapshotTimepoint.Action);
                map.takeSnapshot('first');
                expect(map.getSnapshotCount()).toBe(1);

                factory.createSnapshotForCurrentTimepoint(SnapshotTimepoint.Action);
                map.takeSnapshot('second');
                expect(map.getSnapshotCount()).toBe(2);

                // Clearing newer than id=0 must drop the second snapshot but keep the first.
                factory.clearNewerSnapshots(0);
                expect(map.getSnapshotCount()).toBe(1);
                expect(map.getSnapshotProperties('first')).not.toBeNull();
                expect(map.getSnapshotProperties('second')).toBeNull();
            });
        });
    });
});
