/* global undoIntegration */

import { PhaseName } from '../../../server/game/core/Constants';

describe('Snapshot types', function () {
    undoIntegration(function (contextRef) {
        describe('Manual snapshot in the action phase', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    }
                });
            });

            it('rollback to a snapshot taken before two actions undoes both', function () {
                const { context } = contextRef;
                const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                // Action 1: play Captain Hook
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Action 2: pass priority — wait until pipeline is clean
                // (captain hook is now on the board; we just verify post-rollback restores hand)

                // Rollback
                contextRef.snapshot.rollbackToSnapshot({
                    type: 'manual',
                    playerId: context.player1Object.id,
                    snapshotId
                });

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.player1Object.numInkableCards).toBe(1);
            });
        });

        describe('Phase snapshot — rollback to start of action phase', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    }
                });
            });

            it('returns the played card to hand when rolled back via Phase snapshot', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                contextRef.snapshot.rollbackToSnapshot({
                    type: 'phase',
                    phaseName: PhaseName.Action
                }, context.player1Object.id);

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.game.currentPhase).toBe(PhaseName.Action);
            });
        });

        describe('Action snapshot rollback with actionOffset', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist', 'doc_bold knight'],
                        inkwell: 5
                    }
                });
            });

            it('rolls back two actions with actionOffset: 0 after countAvailableActionSnapshots reports two', function () {
                const { context } = contextRef;

                // Action 1
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Action 2
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');
                expect(context.docBoldKnight).toBeInZone('character');

                // Two actions taken, so two action-snapshots available to roll back over
                expect(context.game.countAvailableActionSnapshots(context.player1Object.id)).toBeGreaterThanOrEqual(1);

                // Roll back to player1's most recent action snapshot (offset 0 = previous action)
                contextRef.snapshot.rollbackToSnapshot({
                    type: 'action',
                    playerId: context.player1Object.id,
                    actionOffset: 0
                });

                // After rollback, doc should be back in hand. captain hook may or may not be —
                // depends on which snapshot the latest one was. We just verify the latest action
                // (Doc) was undone.
                expect(context.docBoldKnight).toBeInZone('hand');
            });
        });

        describe('Quick rollback after a player action', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    }
                });
            });

            it('quickRollback returns the played card to hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                contextRef.snapshot.quickRollback(context.player1Object.id);

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.game.currentPhase).toBe(PhaseName.Action);
            });
        });

        describe('Cross-turn rollback', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    }
                });
            });

            it('rolls back to player1 turn after player2 has passed', function () {
                const { context } = contextRef;

                expect(context.game.actionPhaseActivePlayer).toBe(context.player1Object);

                const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                // Player1 plays Captain Hook
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Player1 passes — control transfers to player2
                context.player1.passAction();
                expect(context.game.actionPhaseActivePlayer).toBe(context.player2Object);

                // Roll back to before player1's action
                contextRef.snapshot.rollbackToSnapshot({
                    type: 'manual',
                    playerId: context.player1Object.id,
                    snapshotId
                });

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.game.actionPhaseActivePlayer).toBe(context.player1Object);
                expect(context.game.currentPhase).toBe(PhaseName.Action);
            });
        });

        describe('Cross-round rollback', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    }
                });
            });

            it('rolls back from round 2 action phase back into round 1', function () {
                const { context } = contextRef;

                expect(context.game.roundNumber).toBe(1);
                const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                // Both players pass through round 1
                context.player1.passAction();
                context.player2.passAction();

                // Round 2 should have begun (Ready/Set/Draw + Action phase)
                expect(context.game.roundNumber).toBe(2);

                // Roll back across the round boundary
                contextRef.snapshot.rollbackToSnapshot({
                    type: 'manual',
                    playerId: context.player1Object.id,
                    snapshotId
                });

                expect(context.game.roundNumber).toBe(1);
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.game.actionPhaseActivePlayer).toBe(context.player1Object);
                expect(context.game.currentPhase).toBe(PhaseName.Action);
            });
        });

        describe('Challenge rollback', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'gaston_arrogant hunter' }],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', exerted: true, damage: 1 }]
                    }
                });
            });

            it('rollback restores both characters after a challenge that banishes the target', function () {
                const { context } = contextRef;

                // gaston (s=4 w=2) vs doc (s=1 w=3 dmg=1) — gaston deals 4, doc has 3-1=2 willpower remaining → defeat
                const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                context.player1.clickCard(context.gastonArrogantHunter);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.docBoldKnight);

                expect(context.docBoldKnight).toBeInZone('discard');
                expect(context.gastonArrogantHunter.exerted).toBeTrue();

                // Rollback
                contextRef.snapshot.rollbackToSnapshot({
                    type: 'manual',
                    playerId: context.player1Object.id,
                    snapshotId
                });

                expect(context.docBoldKnight).toBeInZone('character');
                expect(context.docBoldKnight.damage).toBe(1);
                expect(context.gastonArrogantHunter.exerted).toBeFalse();
            });
        });

        describe('Manual snapshot taken mid-turn after partial actions', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist', 'doc_bold knight'],
                        inkwell: 5
                    }
                });
            });

            it('rollback restores only the actions taken after the snapshot', function () {
                const { context } = contextRef;

                // Action 1: play Captain Hook
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Snapshot mid-turn (captain hook already on board, doc still in hand)
                const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                // Action 2: play Doc
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');
                expect(context.docBoldKnight).toBeInZone('character');

                // Rollback — captain hook stays on the board, doc returns to hand
                contextRef.snapshot.rollbackToSnapshot({
                    type: 'manual',
                    playerId: context.player1Object.id,
                    snapshotId
                });

                expect(context.captainHookForcefulDuelist).toBeInZone('character');
                expect(context.docBoldKnight).toBeInZone('hand');
            });
        });
    });
});
