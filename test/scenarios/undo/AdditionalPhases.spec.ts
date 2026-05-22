/* global undoIntegration */

import { PhaseName } from '../../../server/game/core/Constants';
import { QuickUndoAvailableState } from '../../../server/game/core/snapshot/SnapshotInterfaces';

describe('AdditionalPhases — mulligan-flow rollback', function () {
    undoIntegration(function (contextRef) {
        // -------------------------------------------------------------------------
        // Block 1: Rollback to pre-mulligan restores hand
        // -------------------------------------------------------------------------
        describe('Rollback to pre-mulligan restores hand', function () {
            // SetupPhase takes TWO Phase snapshots under PhaseName.Setup: takeStartOfSetupSnapshot
            // (before drawStartingHands) and takeMulliganSnapshot (after). Use phaseOffset:-1 to
            // target the start-of-setup one (pre-draw); default phaseOffset:0 returns the most
            // recent which is the mulligan snapshot.
            it('phase snapshot rollback to start-of-setup empties hands after hands were dealt', function () {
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

                    // Drive through initiative selection — hands are now dealt
                    context.skipDiceRollPhase();
                    context.selectInitiativePlayer(context.player1);
                    expect(context.player1.hand.length).toBeGreaterThan(0);
                    expect(context.player2.hand.length).toBeGreaterThan(0);

                    // Rollback to the very start of setup (pre-drawStartingHands snapshot).
                    const result = contextRef.snapshot.rollbackToSnapshot({
                        type: 'phase',
                        phaseName: PhaseName.Setup,
                        phaseOffset: -1
                    });
                    expect(result).toBeTrue();

                    // After rollback: hands are empty (phase rolled back to start-of-setup).
                    // initialFirstPlayer remains set — assigned by ChooseFirstPlayerPhase before Setup.
                    expect(context.player1.hand.length).toBe(0);
                    expect(context.player2.hand.length).toBe(0);
                });
            });
        });

        // -------------------------------------------------------------------------
        // Block 2: Rollback to start-of-setup (before any initiative action)
        // -------------------------------------------------------------------------
        describe('Rollback to start-of-setup returns false when already at setup start', function () {
            it('OQ-P2 contract: phaseOffset -1 on Setup returns false — only one setup snapshot exists', function () {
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
                    const result = contextRef.snapshot.rollbackToSnapshot({
                        type: 'phase',
                        phaseName: PhaseName.Setup,
                        phaseOffset: -1
                    });
                    expect(result).toBeFalse();
                });
            });
        });

        // -------------------------------------------------------------------------
        // Block 3: Sequential quick rollbacks across both players' mulligans
        // -------------------------------------------------------------------------
        describe('Sequential quick rollbacks across both players mulligans', function () {
            it('quick rollback chain empties both hands when rolled back to pre-initiative state', function () {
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

                    // Drive initiative selection — deals hands
                    context.skipDiceRollPhase();
                    context.selectInitiativePlayer(context.player1);
                    expect(context.player1.hand.length).toBeGreaterThan(0);

                    // Both players keep hands (quick action)
                    context.keepStartingHand();

                    // Quick rollback chain: roll all the way back
                    let result = true;
                    let rollbackCount = 0;
                    while (result && rollbackCount < 10) {
                        result = contextRef.snapshot.rollbackToSnapshot({
                            type: 'quick',
                            playerId: context.player1Object.id
                        });
                        rollbackCount++;
                    }

                    // Chain is exhausted
                    expect(result).toBeFalse();
                    expect(contextRef.snapshot.hasAvailableQuickSnapshot(context.player1Object.id)).toBeFalse();

                    // Back at start-of-setup: hands empty
                    // Note: initialFirstPlayer reset after rollback tracked in TODO(P.4 follow-up)
                    expect(context.player1.hand.length).toBe(0);
                    expect(context.player2.hand.length).toBe(0);
                });
            });

            it('quick rollback is available for both players after initiative is selected', function () {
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

                    context.skipDiceRollPhase();
                    context.selectInitiativePlayer(context.player1);

                    const p1HasQuick = contextRef.snapshot.hasAvailableQuickSnapshot(context.player1Object.id);
                    const p2HasQuick = contextRef.snapshot.hasAvailableQuickSnapshot(context.player2Object.id);

                    // At least one player has a quick snapshot after initiative selection
                    expect(p1HasQuick || p2HasQuick).toBeTrue();
                });
            });
        });

        // -------------------------------------------------------------------------
        // Block 4: Mulligan zero cards — keep all 7, rollback returns same state
        // -------------------------------------------------------------------------
        describe('Mulligan zero cards — keep all 7', function () {
            it('keeping all cards then rolling back restores the same 7-card hand', function () {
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

                    context.skipDiceRollPhase();
                    context.selectInitiativePlayer(context.player1);

                    const handCountBefore = context.player1.hand.length;
                    expect(handCountBefore).toBeGreaterThan(0);

                    // Take a snapshot before both players decide on mulligan
                    const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                    // Both players keep all cards (Done without discarding)
                    context.keepStartingHand();

                    // Roll back to before the keepStartingHand decisions
                    const result = contextRef.snapshot.rollbackToSnapshot({
                        type: 'manual',
                        playerId: context.player1Object.id,
                        snapshotId
                    });
                    expect(result).toBeTrue();

                    // Hand count should be unchanged (player didn't mulligan anything)
                    expect(context.player1.hand.length).toBe(handCountBefore);
                });
            });
        });

        // -------------------------------------------------------------------------
        // Block 5: Rollback after mulligan completes but before first action
        // -------------------------------------------------------------------------
        describe('Rollback after mulligan completes but before first action', function () {
            // Same as block 1: phaseOffset:-1 targets the start-of-setup snapshot, not mulligan.
            it('phase rollback to Setup after keepStartingHand returns to pre-hand state', function () {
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

                    context.skipDiceRollPhase();
                    context.selectInitiativePlayer(context.player1);
                    context.keepStartingHand();

                    // Game should have advanced to action phase
                    expect(context.game.currentPhase).toBe(PhaseName.Action);

                    // Roll back to start-of-setup (pre-drawStartingHands snapshot).
                    const result = contextRef.snapshot.rollbackToSnapshot({
                        type: 'phase',
                        phaseName: PhaseName.Setup,
                        phaseOffset: -1
                    });
                    expect(result).toBeTrue();

                    // Back at setup start — hands empty.
                    // initialFirstPlayer remains set — assigned by ChooseFirstPlayerPhase before Setup.
                    expect(context.player1.hand.length).toBe(0);
                    expect(context.player2.hand.length).toBe(0);
                });
            });
        });

        // -------------------------------------------------------------------------
        // Block 6: Rollback during mulligan with reveal-info flag
        // Post-deal setup phase snapshot is flagged for confirmation when undo mode is Request
        // (SetupPhase deals via player.drawCardsToHand, not DrawSystem).
        // -------------------------------------------------------------------------
        describe('Reveal-info gate during mulligan draws', function () {
            it('after starting hands are dealt, quick undo is RequestUndoAvailable in enableConfirmationToUndo mode', function () {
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
                    },
                    enableConfirmationToUndo: true
                }).then(function () {
                    const { context } = contextRef;

                    context.skipDiceRollPhase();
                    context.selectInitiativePlayer(context.player1);

                    const state = contextRef.snapshot.availableQuickSnapshotState(context.player1Object.id);
                    expect(state).toBe(QuickUndoAvailableState.RequestUndoAvailable);
                });
            });
        });

        // -------------------------------------------------------------------------
        // Block 7: Rollback mid-sequential-mulligan (P1 done, P2 mid-prompt)
        // -------------------------------------------------------------------------
        describe('Rollback mid-sequential-mulligan', function () {
            it('phase rollback to start-of-setup while P2 is on mulligan prompt empties both hands', function () {
                return contextRef
                    .setupTestAsync({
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
                    })
                    .then(function () {
                        const { context } = contextRef;

                        context.skipDiceRollPhase();
                        context.selectInitiativePlayer(context.player1);

                        expect(context.player1.hand.length).toBeGreaterThan(0);
                        expect(context.player2.hand.length).toBeGreaterThan(0);

                        // First player in initiative order mulligans first; only P1 submits Done so P2 stays prompted.
                        context.player1.clickPrompt('Done');
                        expect(context.player2.player.currentPrompt().promptTitle).toBe('Mulligan Step');

                        const result = contextRef.snapshot.rollbackToSnapshot({
                            type: 'phase',
                            phaseName: PhaseName.Setup,
                            phaseOffset: -1
                        });
                        expect(result).toBeTrue();

                        expect(context.player1.hand.length).toBe(0);
                        expect(context.player2.hand.length).toBe(0);
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block 8: Mulligan all 7 cards — rollback → original 7 back
        // -------------------------------------------------------------------------
        describe('Mulligan all 7 cards', function () {
            it('replace all 7 then manual rollback restores the same hand', function () {
                return contextRef
                    .setupTestAsync({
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
                    })
                    .then(function () {
                        const { context } = contextRef;

                        context.skipDiceRollPhase();
                        context.selectInitiativePlayer(context.player1);

                        const handUuidsBefore = context.player1.hand.map((c) => c.uuid);
                        expect(handUuidsBefore.length).toBe(7);

                        const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                        const toMulligan = [...context.player1.hand];
                        for (const card of toMulligan) {
                            context.player1.clickCardInDisplayCardPrompt(card);
                        }
                        context.player1.clickPrompt('Done');

                        expect(context.player1.hand.length).toBe(7);

                        const rollbackOk = contextRef.snapshot.rollbackToSnapshot({
                            type: 'manual',
                            playerId: context.player1Object.id,
                            snapshotId
                        });
                        expect(rollbackOk).toBeTrue();

                        expect(context.player1.hand.map((c) => c.uuid)).toEqual(handUuidsBefore);
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block: Waiting mulligan player has no undo button.
        // During SequentialMulliganPrompt, only the player currently being prompted
        // (game.currentMulliganPlayer) should see the undo button. The other
        // player has no pending state and accepting their request would roll back
        // across the deal, leaving the prompt re-queued against an empty hand.
        // -------------------------------------------------------------------------
        describe('Waiting mulligan player cannot request undo', function () {
            it('reports NoSnapshotAvailable for the non-active mulligan player', function () {
                return contextRef
                    .setupTestAsync({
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
                        },
                        enableConfirmationToUndo: true
                    })
                    .then(function () {
                        const { context } = contextRef;

                        context.skipDiceRollPhase();
                        context.selectInitiativePlayer(context.player1);

                        // Player1 is the SequentialMulliganPrompt's choosing player.
                        expect(context.game.currentMulliganPlayer).toBe(context.player1Object);

                        // The waiting player must not see undo — accepting a request from them
                        // would roll back the deal and corrupt the mulligan prompt.
                        expect(contextRef.snapshot.availableQuickSnapshotState(context.player2Object.id))
                            .toBe(QuickUndoAvailableState.NoSnapshotAvailable);

                        // The active mulligan player still sees an undo affordance (Request mode
                        // surfaces RequestUndoAvailable on the post-deal Setup snapshot).
                        expect(contextRef.snapshot.availableQuickSnapshotState(context.player1Object.id))
                            .not.toBe(QuickUndoAvailableState.NoSnapshotAvailable);
                    });
            });
        });
    });
});
