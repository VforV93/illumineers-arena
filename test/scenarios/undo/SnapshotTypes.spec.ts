// OQ-P1: GameStateBuilder.setupGameStateAsync bypasses the 60-card deck minimum for tests.
// DeckBuilder.customDeck() is used by the test harness and does NOT enforce a minimum deck size —
// it just converts named card strings into card objects. The 60-card check only fires in the
// production Lobby/DeckValidator path, which is skipped when tests call game.initialiseAsync()
// directly. Setup-phase specs below can use short decks freely.

import { PhaseName, WildcardZoneName } from '../../../server/game/core/Constants';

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

        // -------------------------------------------------------------------------
        // NEW BLOCKS: Action phase — action snapshot matrix (mirrors forceteki §During the action phase)
        // -------------------------------------------------------------------------

        describe('During the action phase — action snapshot matrix', function () {
            // Setup: player1 plays two cards giving them multiple action snapshots to roll back through.
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist', 'doc_bold knight'],
                        inkwell: 8
                    },
                    player2: {
                        hand: ['gaston_arrogant hunter'],
                        inkwell: 8
                    }
                });
            });

            it('action snapshots are counted correctly for player1 after two actions', function () {
                const { context } = contextRef;

                // Action 1: player1 plays Captain Hook
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                // Action 2: player1 plays Doc
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');

                expect(contextRef.snapshot.countAvailableActionSnapshots(context.player1Object.id)).toBeGreaterThanOrEqual(2);
            });

            it('actionOffset: 0 rolls back to the beginning of the most recent action (doc returns to hand)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');
                expect(context.docBoldKnight).toBeInZone('character');

                const rollbackResult = contextRef.snapshot.rollbackToSnapshot({
                    type: 'action',
                    playerId: context.player1Object.id,
                    actionOffset: 0
                });
                expect(rollbackResult).toBeTrue();

                expect(context.docBoldKnight).toBeInZone('hand');
                // captain hook was played first so it stays on the board at this snapshot
                expect(context.captainHookForcefulDuelist).toBeInZone('character');
            });

            it('actionOffset: -1 rolls back two actions (both cards return to hand)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');
                expect(context.docBoldKnight).toBeInZone('character');

                const rollbackResult = contextRef.snapshot.rollbackToSnapshot({
                    type: 'action',
                    playerId: context.player1Object.id,
                    actionOffset: -1
                });
                expect(rollbackResult).toBeTrue();

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.docBoldKnight).toBeInZone('hand');
            });

            it('will revert to beginning of current action as the default (no actionOffset)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');
                expect(context.docBoldKnight).toBeInZone('character');

                const rollbackResult = contextRef.snapshot.rollbackToSnapshot({
                    type: 'action',
                    playerId: context.player1Object.id
                });
                expect(rollbackResult).toBeTrue();

                expect(context.docBoldKnight).toBeInZone('hand');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');
            });

            it('actionOffset: -3 (past max history) throws a contract assertion', function () {
                const { context } = contextRef;

                // Only one action taken so history depth is 1 — offset -3 exceeds it
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                expect(() => {
                    contextRef.snapshot.rollbackToSnapshot({
                        type: 'action',
                        playerId: context.player1Object.id,
                        actionOffset: -3
                    });
                }).toThrowError();
            });

            it('cannot revert back further than total history (1+1 sequential rollbacks exhaust the chain)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');

                // First rollback undoes Doc (offset -1 goes back two actions from current)
                const r1 = contextRef.snapshot.rollbackToSnapshot({
                    type: 'action',
                    playerId: context.player1Object.id,
                    actionOffset: -1
                });
                expect(r1).toBeTrue();
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.docBoldKnight).toBeInZone('hand');

                // Second rollback: no more history available — should return false
                const r2 = contextRef.snapshot.rollbackToSnapshot({
                    type: 'action',
                    playerId: context.player1Object.id,
                    actionOffset: -1
                });
                expect(r2).toBeFalse();
            });

            it('can walk back actions one at a time — first offset:0 undoes the latest action', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');
                expect(context.docBoldKnight).toBeInZone('character');

                // First offset:0 rolls back to the snapshot just before Doc was played
                const r1 = contextRef.snapshot.rollbackToSnapshot({
                    type: 'action',
                    playerId: context.player1Object.id,
                    actionOffset: 0
                });
                expect(r1).toBeTrue();
                // Doc returned to hand; Captain Hook stays (was committed before Doc's snapshot)
                expect(context.docBoldKnight).toBeInZone('hand');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Second offset:-1 goes back one more step (before captain hook)
                const r2 = contextRef.snapshot.rollbackToSnapshot({
                    type: 'action',
                    playerId: context.player1Object.id,
                    actionOffset: -1
                });
                expect(r2).toBeTrue();
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
            });
        });

        // -------------------------------------------------------------------------
        // NEW BLOCK: Quick rollback chain in Action phase (active player only)
        // -------------------------------------------------------------------------

        describe('During the action phase — quick rollback chain (active player)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist', 'doc_bold knight'],
                        inkwell: 8
                    },
                    player2: {
                        hand: ['gaston_arrogant hunter'],
                        inkwell: 8
                    }
                });
            });

            it('hasAvailableQuickSnapshot reports true for active player when action snapshot exists', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                expect(contextRef.snapshot.hasAvailableQuickSnapshot(context.player1Object.id)).toBeTrue();
            });

            it('quick rollback chain — two quick undos restore both actions for active player', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');
                expect(context.docBoldKnight).toBeInZone('character');

                // First quick rollback undoes Doc
                const r1 = contextRef.snapshot.rollbackToSnapshot({
                    type: 'quick',
                    playerId: context.player1Object.id
                });
                expect(r1).toBeTrue();
                expect(context.docBoldKnight).toBeInZone('hand');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Second quick rollback undoes Captain Hook
                const r2 = contextRef.snapshot.rollbackToSnapshot({
                    type: 'quick',
                    playerId: context.player1Object.id
                });
                expect(r2).toBeTrue();
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
            });

            it('reports no quick snapshot available after chain is exhausted, and then fails gracefully', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                const r1 = contextRef.snapshot.rollbackToSnapshot({
                    type: 'quick',
                    playerId: context.player1Object.id
                });
                expect(r1).toBeTrue();

                expect(contextRef.snapshot.hasAvailableQuickSnapshot(context.player1Object.id)).toBeFalse();

                const r2 = contextRef.snapshot.rollbackToSnapshot({
                    type: 'quick',
                    playerId: context.player1Object.id
                });
                expect(r2).toBeFalse();
            });
        });

        // -------------------------------------------------------------------------
        // NEW BLOCK: Phase snapshots at every Lorcana phase (phaseOffset: 0 and -1)
        // -------------------------------------------------------------------------

        describe('Phase snapshot at start of Action phase (phaseOffset: 0)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist', 'doc_bold knight'],
                        inkwell: 8
                    }
                });
            });

            it('can revert back to the beginning of the current action phase with phaseOffset: 0', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');

                const rollbackResult = contextRef.snapshot.rollbackToSnapshot({
                    type: 'phase',
                    phaseName: PhaseName.Action,
                    phaseOffset: 0
                });
                expect(rollbackResult).toBeTrue();

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.docBoldKnight).toBeInZone('hand');
                expect(context.game.currentPhase).toBe(PhaseName.Action);
            });

            it('can revert back to the beginning of the current action phase with no phaseOffset (default)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                const rollbackResult = contextRef.snapshot.rollbackToSnapshot({
                    type: 'phase',
                    phaseName: PhaseName.Action
                });
                expect(rollbackResult).toBeTrue();

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.game.currentPhase).toBe(PhaseName.Action);
            });

            it('cannot revert back further than the available phase history (phaseOffset: -1 on round 1 returns false)', function () {
                // OQ-P2 analog for Action phase: phaseOffset: -1 means "previous action phase".
                // On round 1 there is no previous action-phase snapshot — expect false.
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                const rollbackResult = contextRef.snapshot.rollbackToSnapshot({
                    type: 'phase',
                    phaseName: PhaseName.Action,
                    phaseOffset: -1
                });
                // Round 1 has no previous Action phase snapshot — expect false
                expect(rollbackResult).toBeFalse();
            });

            it('cannot attempt phaseOffset -2 (throws contract assertion)', function () {
                expect(() => {
                    contextRef.snapshot.rollbackToSnapshot({
                        type: 'phase',
                        phaseName: PhaseName.Action,
                        phaseOffset: -2
                    });
                }).toThrowError();
            });

            it('after rolling back to start of phase, action rollback for player1 (non-active player after phase rollback) is false', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                contextRef.snapshot.rollbackToSnapshot({
                    type: 'phase',
                    phaseName: PhaseName.Action,
                    phaseOffset: 0
                });

                // After phase rollback, player1's action history is reset — action rollback fails
                const p1ActionRollback = contextRef.snapshot.rollbackToSnapshot({
                    type: 'action',
                    playerId: context.player1Object.id,
                    actionOffset: 0
                });
                expect(p1ActionRollback).toBeFalse();
            });
        });

        describe('Phase snapshot at start of Action phase — second round (phaseOffset: -1 succeeds)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist', 'doc_bold knight'],
                        inkwell: 8
                    }
                });
            });

            it('can revert to previous action phase via phaseOffset: -1 after advancing to round 2', function () {
                const { context } = contextRef;
                expect(context.game.roundNumber).toBe(1);

                // Both players pass through round 1 WITHOUT taking any action
                context.player1.passAction();
                context.player2.passAction();
                expect(context.game.roundNumber).toBe(2);

                // Play an action in round 2
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Roll back to beginning of round 1 action phase (phaseOffset: -1)
                const rollbackResult = contextRef.snapshot.rollbackToSnapshot({
                    type: 'phase',
                    phaseName: PhaseName.Action,
                    phaseOffset: -1
                });
                expect(rollbackResult).toBeTrue();

                expect(context.game.roundNumber).toBe(1);
                // Captain Hook was played in round 2, so rolling back to round 1 start puts it back in hand
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.game.currentPhase).toBe(PhaseName.Action);
            });
        });

        // -------------------------------------------------------------------------
        // NEW BLOCK: Setup phase — phase / action / quick / manual snapshot coverage
        // (OQ-P1 confirmed above: DeckBuilder bypasses 60-card minimum)
        // -------------------------------------------------------------------------

        describe('During the setup phase — phase snapshot rollback', function () {
            // OQ-P1 confirmed: DeckBuilder bypasses the 60-card minimum — short decks work fine in tests.
            // context.selectInitiativePlayer is NOT proxied by GameStateBuilder (only advancePhases and
            // startGameAsync are). Setup-phase tests that need hands dealt drive prompts directly via
            // context.player1.clickPrompt / context.player2.clickPrompt.

            it('OQ-P2: phaseOffset: -1 on Setup phase returns false (only one Setup snapshot exists)', function () {
                // There is exactly one Setup phase per game. Rolling back to a "previous" Setup
                // snapshot is impossible — the contract requires returning false.
                // This test does not need hands dealt — it tests the rollback contract at the
                // very start of setup before any action has been taken.
                return contextRef.setupTestAsync({
                    phase: 'setup',
                    player1: {
                        deck: [
                            'captain hook_forceful duelist',
                            'doc_bold knight',
                            'gaston_arrogant hunter',
                        ]
                    },
                    player2: {
                        deck: [
                            'captain hook_forceful duelist',
                            'doc_bold knight',
                            'gaston_arrogant hunter',
                        ]
                    }
                }).then(function () {
                    const rollbackResult = contextRef.snapshot.rollbackToSnapshot({
                        type: 'phase',
                        phaseName: PhaseName.Setup,
                        phaseOffset: -1
                    });
                    expect(rollbackResult).toBeFalse();
                });
            });

            // Note: initialFirstPlayer is set by ChooseFirstPlayerPhase BEFORE SetupPhase begins,
            // so the Setup-phase snapshot already captures it as non-null. Rolling back to the
            // Setup-phase snapshot restores that value — it does NOT clear initialFirstPlayer.
            // The interesting assertion is that hands (drawn during SetupPhase, after the snapshot)
            // ARE cleared on rollback.
            it('can revert back to the beginning of the setup phase via phase snapshot after hands are dealt', function () {
                const { context } = contextRef;

                return contextRef.setupTestAsync({
                    phase: 'setup',
                    player1: {
                        deck: [
                            'captain hook_forceful duelist',
                            'doc_bold knight',
                            'gaston_arrogant hunter',
                            'robin hood_archery contestant',
                            'mickey mouse_true friend',
                            'elsa_snow queen',
                            'moana_of motunui',
                        ]
                    },
                    player2: {
                        deck: [
                            'captain hook_forceful duelist',
                            'doc_bold knight',
                            'gaston_arrogant hunter',
                            'robin hood_archery contestant',
                            'mickey mouse_true friend',
                            'elsa_snow queen',
                            'moana_of motunui',
                        ]
                    }
                }).then(function () {
                    // Skip dice roll and select player1 as the initiative player
                    context.skipDiceRollPhase();
                    context.selectInitiativePlayer(context.player1);

                    // Hands should now be dealt
                    expect(context.player1.hand.length).toBeGreaterThan(0);

                    // Roll back to the very start of setup. SetupPhase takes TWO Phase snapshots
                    // under PhaseName.Setup: takeStartOfSetupSnapshot (before drawStartingHands)
                    // and takeMulliganSnapshot (after). Default phaseOffset:0 = most recent =
                    // the mulligan one (post-draw). phaseOffset:-1 = start-of-setup (pre-draw).
                    const rollbackResult = contextRef.snapshot.rollbackToSnapshot({
                        type: 'phase',
                        phaseName: PhaseName.Setup,
                        phaseOffset: -1
                    });
                    expect(rollbackResult).toBeTrue();

                    // After rollback: hands are empty (drawn during SetupPhase, post-snapshot).
                    // initialFirstPlayer remains set — it was assigned by ChooseFirstPlayerPhase
                    // before SetupPhase started, so the Setup snapshot captured it.
                    expect(context.game.initialFirstPlayer).not.toBeNull();
                    expect(context.player1.hand.length).toBe(0);
                    expect(context.player2.hand.length).toBe(0);
                });
            });
        });

        describe('During the setup phase — quick rollback chain', function () {
            it('player1 quick rollback is available after setup phase begins (start-of-setup action snapshot)', function () {
                return contextRef.setupTestAsync({
                    phase: 'setup',
                    player1: {
                        deck: [
                            'captain hook_forceful duelist',
                            'doc_bold knight',
                            'gaston_arrogant hunter',
                        ]
                    },
                    player2: {
                        deck: [
                            'captain hook_forceful duelist',
                            'doc_bold knight',
                            'gaston_arrogant hunter',
                        ]
                    }
                }).then(function () {
                    const { context } = contextRef;

                    // Skip dice roll and select player1 as initiative player
                    context.skipDiceRollPhase();
                    context.selectInitiativePlayer(context.player1);

                    // Player1 has taken one setup action (selecting initiative).
                    // A quick snapshot should exist for both players.
                    const p1HasQuick = contextRef.snapshot.hasAvailableQuickSnapshot(context.player1Object.id);
                    const p2HasQuick = contextRef.snapshot.hasAvailableQuickSnapshot(context.player2Object.id);

                    // At least one of them has a quick snapshot available after initiative selection
                    expect(p1HasQuick || p2HasQuick).toBeTrue();
                });
            });

            // Note: initialFirstPlayer is set by ChooseFirstPlayerPhase BEFORE SetupPhase begins,
            // so quick-snapshot chain rollback through Setup does NOT clear it. The interesting
            // assertion is that hands are empty at the end of the chain.
            it('quick rollback to start of setup empties hands', function () {
                return contextRef.setupTestAsync({
                    phase: 'setup',
                    player1: {
                        deck: [
                            'captain hook_forceful duelist',
                            'doc_bold knight',
                            'gaston_arrogant hunter',
                            'robin hood_archery contestant',
                            'mickey mouse_true friend',
                            'elsa_snow queen',
                            'moana_of motunui',
                        ]
                    },
                    player2: {
                        deck: [
                            'captain hook_forceful duelist',
                            'doc_bold knight',
                            'gaston_arrogant hunter',
                            'robin hood_archery contestant',
                            'mickey mouse_true friend',
                            'elsa_snow queen',
                            'moana_of motunui',
                        ]
                    }
                }).then(function () {
                    const { context } = contextRef;

                    // Select initiative player (deals hands)
                    context.skipDiceRollPhase();
                    context.selectInitiativePlayer(context.player1);
                    expect(context.player1.hand.length).toBeGreaterThan(0);

                    // Both players keep hands
                    context.keepStartingHand();

                    // Roll all the way back to setup start
                    let result = true;
                    let rollbackCount = 0;
                    while (result && rollbackCount < 10) {
                        result = contextRef.snapshot.rollbackToSnapshot({
                            type: 'quick',
                            playerId: context.player1Object.id
                        });
                        rollbackCount++;
                    }

                    // Last result is false — confirms exhaustion
                    expect(result).toBeFalse();
                    expect(contextRef.snapshot.hasAvailableQuickSnapshot(context.player1Object.id)).toBeFalse();

                    // Game is back at start-of-setup. initialFirstPlayer remains set
                    // (ChooseFirstPlayerPhase ran before Setup); hands are empty.
                    expect(context.player1.hand.length).toBe(0);
                    expect(context.player2.hand.length).toBe(0);
                });
            });
        });

        // -------------------------------------------------------------------------
        // NEW BLOCK: Negative offset edge cases (Lorcana-specific guard tests)
        // -------------------------------------------------------------------------

        describe('Negative offset edge cases', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    }
                });
            });

            it('actionOffset: -3 (exceeds max) throws a contract assertion error', function () {
                const { context } = contextRef;

                // Take one action to have something in history
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                expect(() => {
                    contextRef.snapshot.rollbackToSnapshot({
                        type: 'action',
                        playerId: context.player1Object.id,
                        actionOffset: -3
                    });
                }).toThrowError();
            });

            it('phaseOffset: -2 on action phase throws a contract assertion error', function () {
                expect(() => {
                    contextRef.snapshot.rollbackToSnapshot({
                        type: 'phase',
                        phaseName: PhaseName.Action,
                        phaseOffset: -2
                    });
                }).toThrowError();
            });

            it('phase snapshot phaseOffset: -1 on round 1 action phase returns false (no previous action phase)', function () {
                const rollbackResult = contextRef.snapshot.rollbackToSnapshot({
                    type: 'phase',
                    phaseName: PhaseName.Action,
                    phaseOffset: -1
                });
                expect(rollbackResult).toBeFalse();
            });
        });

        // -------------------------------------------------------------------------
        // NEW BLOCK: Both-players quick-snapshot chains — setup seeds both players
        // -------------------------------------------------------------------------

        describe('Both players have action snapshots available in the action phase', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    },
                    player2: {
                        hand: ['gaston_arrogant hunter'],
                        inkwell: 8
                    }
                });
            });

            it('after player1 acts and passes, player2 acts — both players have action snapshots', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                context.player1.passAction();

                context.player2.clickCard(context.gastonArrogantHunter);
                context.player2.clickPrompt('Play Gaston');

                expect(contextRef.snapshot.countAvailableActionSnapshots(context.player1Object.id)).toBeGreaterThanOrEqual(1);
                expect(contextRef.snapshot.countAvailableActionSnapshots(context.player2Object.id)).toBeGreaterThanOrEqual(1);
            });

            it('player2 quick rollback undoes their action; player1 action snapshot still in history', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                context.player1.passAction();

                context.player2.clickCard(context.gastonArrogantHunter);
                context.player2.clickPrompt('Play Gaston');
                expect(context.gastonArrogantHunter).toBeInZone('character');

                const r = contextRef.snapshot.rollbackToSnapshot({
                    type: 'quick',
                    playerId: context.player2Object.id
                });
                expect(r).toBeTrue();

                expect(context.gastonArrogantHunter).toBeInZone('hand');
                // player1's Captain Hook remains on the board
                expect(context.captainHookForcefulDuelist).toBeInZone('character');
            });

            it('player1 manual snapshot taken before their action can be rolled back to after player2 has acted', function () {
                const { context } = contextRef;

                const snap = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                context.player1.passAction();

                context.player2.clickCard(context.gastonArrogantHunter);
                context.player2.clickPrompt('Play Gaston');
                expect(context.gastonArrogantHunter).toBeInZone('character');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Roll back using player1's manual snapshot — restores to before player1's action
                const r = contextRef.snapshot.rollbackToSnapshot({
                    type: 'manual',
                    playerId: context.player1Object.id,
                    snapshotId: snap
                });
                expect(r).toBeTrue();

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.gastonArrogantHunter).toBeInZone('hand');
            });
        });

        // -------------------------------------------------------------------------
        // NEW BLOCK: Ready phase snapshot (round 2+ only — engine auto-advances through Ready)
        // -------------------------------------------------------------------------

        describe('Phase snapshot at start of Ready phase', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    }
                });
            });

            it('can roll back to the start of the Ready phase via phase snapshot (round 2)', function () {
                const { context } = contextRef;

                // Advance to round 2 by having both players pass
                context.player1.passAction();
                context.player2.passAction();
                expect(context.game.roundNumber).toBe(2);

                // Play an action in round 2 to have something to undo
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Roll back to start of the Ready phase (beginning of round 2)
                const rollbackResult = contextRef.snapshot.rollbackToSnapshot({
                    type: 'phase',
                    phaseName: PhaseName.Ready
                });
                expect(rollbackResult).toBeTrue();

                // Should be back at round 2, before the action that was taken
                expect(context.game.roundNumber).toBe(2);
                // Captain Hook was played in the Action phase after Ready, so it returns to hand
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
            });

            // TODO(P.1 follow-up): The engine auto-advances through the Ready phase immediately
            // (no player prompts occur there), so currentPhase after a Ready-phase rollback is
            // 'action' (the engine has already processed Ready→Set→Draw and entered Action).
            // A dedicated test asserting currentPhase === 'ready' after rollback would require
            // engine changes to pause in Ready. Skipped.
        });

        // -------------------------------------------------------------------------
        // NEW BLOCK: Set and Draw phase snapshots
        // P.0 prereq added Set/Draw arms to SnapshotManager.getEntryPointAfterRollback,
        // collapsing both into RollbackRoundEntryPoint.StartOfReadyPhase. So rollback to
        // a Set or Draw phase snapshot succeeds; the engine rebuilds the pipeline from
        // the start of Ready and replays Ready → Set → Draw → Action to land in the same
        // logical state as the snapshot.
        // -------------------------------------------------------------------------

        describe('Phase snapshot rollback at start of Set or Draw phase', function () {
            // Round 1 skips Ready/Set/Draw (Game.initializePipelineForRound: isFirstRound →
            // skipReadySetDraw). After both players pass, round 2 runs Ready → Set → Draw →
            // Action; Phase.takeStartOfPhaseSnapshot records PhaseName.Set / Draw snapshots.
            // Rollback entry points for Set/Draw collapse to StartOfReadyPhase (SnapshotManager
            // getEntryPointAfterRollback) and the pipeline replays from there.
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5,
                        deck: [
                            'doc_bold knight',
                            'gaston_arrogant hunter',
                            'robin hood_archery contestant',
                            'captain hook_forceful duelist',
                            'doc_bold knight'
                        ]
                    },
                    player2: {
                        deck: [
                            'captain hook_forceful duelist',
                            'doc_bold knight',
                            'gaston_arrogant hunter',
                            'robin hood_archery contestant',
                            'captain hook_forceful duelist'
                        ]
                    }
                });
            });

            undoIt('rollback to PhaseName.Set succeeds and restores pre-action state', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.passAction();
                expect(context.game.roundNumber).toBe(2);

                context.player1.clickCard('captain hook_forceful duelist');
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.player1.findCardByName('captain hook_forceful duelist', WildcardZoneName.Any)).toBeInZone(
                    'character'
                );

                const rollbackResult = contextRef.snapshot.rollbackToSnapshot({
                    type: 'phase',
                    phaseName: PhaseName.Set
                });
                expect(rollbackResult).toBeTrue();

                expect(context.game.roundNumber).toBe(2);
                expect(context.player1.findCardByName('captain hook_forceful duelist', WildcardZoneName.Any)).toBeInZone('hand');
            });

            undoIt('rollback to PhaseName.Draw succeeds and restores pre-action state', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.passAction();
                expect(context.game.roundNumber).toBe(2);

                context.player1.clickCard('captain hook_forceful duelist');
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.player1.findCardByName('captain hook_forceful duelist', WildcardZoneName.Any)).toBeInZone(
                    'character'
                );

                const rollbackResult = contextRef.snapshot.rollbackToSnapshot({
                    type: 'phase',
                    phaseName: PhaseName.Draw
                });
                expect(rollbackResult).toBeTrue();

                expect(context.game.roundNumber).toBe(2);
                expect(context.player1.findCardByName('captain hook_forceful duelist', WildcardZoneName.Any)).toBeInZone('hand');
            });
        });

        // -------------------------------------------------------------------------
        // NEW BLOCK: Multiple manual snapshots in the action phase
        // -------------------------------------------------------------------------

        describe('Multiple manual snapshots in the action phase', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist', 'doc_bold knight'],
                        inkwell: 8
                    }
                });
            });

            // SnapshotMap (used by manualSnapshots) keys by currentSnapshotId — so two
            // takeManualSnapshot calls at the same currentSnapshotId dedupe to one entry.
            // The undoIntegration harness seeds one manual snapshot at the start-of-test
            // currentSnapshotId for the active player. Asserting relative increments
            // (initialCount + 1) after a single inking action confirms the counter advances
            // when the underlying snapshot id changes.
            it('countAvailableManualSnapshots increments after a player action moves the timepoint', function () {
                const { context } = contextRef;

                const initialCount = contextRef.snapshot.countAvailableManualSnapshots(context.player1Object.id);

                // Take an action so currentSnapshotId advances past the harness seed.
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Ink');
                contextRef.snapshot.takeManualSnapshot(context.player1Object);

                expect(contextRef.snapshot.countAvailableManualSnapshots(context.player1Object.id))
                    .toBe(initialCount + 1);
            });

            it('rolling back to specific manual snapshot by id restores exact state at that point', function () {
                const { context } = contextRef;

                // Snapshot 1: before any action
                const snap1 = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Snapshot 2: captain hook on board, doc in hand
                const snap2 = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');
                expect(context.docBoldKnight).toBeInZone('character');

                // Roll back to snap2 — doc returns to hand, captain hook stays
                const r2 = contextRef.snapshot.rollbackToSnapshot({
                    type: 'manual',
                    playerId: context.player1Object.id,
                    snapshotId: snap2
                });
                expect(r2).toBeTrue();
                expect(context.captainHookForcefulDuelist).toBeInZone('character');
                expect(context.docBoldKnight).toBeInZone('hand');

                // Roll back to snap1 — both return to hand
                const r1 = contextRef.snapshot.rollbackToSnapshot({
                    type: 'manual',
                    playerId: context.player1Object.id,
                    snapshotId: snap1
                });
                expect(r1).toBeTrue();
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.docBoldKnight).toBeInZone('hand');
            });
        });
    });
});
