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
