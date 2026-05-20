/* global undoIntegration, specIt */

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
                expect(context.game.hasAvailableQuickSnapshot(context.player1Object.id)).toBe(
                    QuickUndoAvailableState.WaitingForConfirmation
                );
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Opponent allows
                context.player2.clickPrompt('Allow');
                context.game.continue();

                expect(context.game.undoConfirmationOpen).toBeFalse();
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.game.currentPhase).toBe(PhaseName.Action);
            });

            it('does not queue a second confirmation prompt while one is already pending', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                contextRef.snapshot.quickRollback(context.player1Object.id);

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                const first = context.game.rollbackToSnapshot(context.player1Object.id, {
                    type: 'quick',
                    playerId: context.player1Object.id
                });
                context.game.continue();

                expect(first).toBeTrue();
                expect(context.game.undoConfirmationOpen).toBeTrue();

                const second = context.game.rollbackToSnapshot(context.player1Object.id, {
                    type: 'quick',
                    playerId: context.player1Object.id
                });
                expect(second).toBeFalse();
                expect(context.game.undoConfirmationOpen).toBeTrue();

                context.player2.clickPrompt('Deny');
                context.game.continue();

                expect(context.game.undoConfirmationOpen).toBeFalse();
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

        // ---------------------------------------------------------------------------
        // Control: no-info action — inking a card is FreeUndoAvailable
        // ---------------------------------------------------------------------------
        describe('Control: no-info action does not require confirmation', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist', 'doc_bold knight'],
                        inkwell: 2
                    },
                    enableConfirmationToUndo: true
                });
            });

            it('inking a card reveals no hidden info — FreeUndoAvailable', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Ink');

                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeFalse();
                expect(context.game.hasAvailableQuickSnapshot(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.FreeUndoAvailable);
            });
        });

        // ---------------------------------------------------------------------------
        // Reveal-info gate: DrawSystem
        // Card: second star to the right (Sing Together 10, chosen player draws 5)
        // ---------------------------------------------------------------------------
        describe('Reveal-info gate: draw a card from own deck (DrawSystem)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['second star to the right'],
                        inkwell: 10,
                        deck: ['captain hook_forceful duelist', 'doc_bold knight', 'robin hood_archery contestant',
                            'captain hook_forceful duelist', 'doc_bold knight']
                    },
                    enableConfirmationToUndo: true
                });
            });

            it('requires confirmation after drawing from own deck', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.secondStarToTheRight);
                context.player1.clickPrompt('Play Second Star to the Right');
                context.player1.clickPrompt('You Draw');

                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeTrue();
                expect(context.game.hasAvailableQuickSnapshot(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.RequestUndoAvailable);
            });
        });

        // ---------------------------------------------------------------------------
        // Reveal-info gate: SearchDeckSystem
        // Card: alma madrigal_family matriarch (deck search on play)
        // ---------------------------------------------------------------------------
        describe('Reveal-info gate: search own deck (SearchDeckSystem)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['alma madrigal_family matriarch'],
                        inkwell: 10,
                        deck: ['captain hook_forceful duelist', 'doc_bold knight', 'robin hood_archery contestant',
                            'captain hook_forceful duelist', 'doc_bold knight']
                    },
                    enableConfirmationToUndo: true
                });
            });

            it('requires confirmation after searching own deck', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.almaMadrigalFamilyMatriarch);
                context.player1.clickPrompt('Play Alma Madrigal');
                // Accept the optional When-Played ability — clicking the ability title
                // triggers the search. The optional-ability prompt uses the full ability
                // title as the choice (Pass declines).
                context.player1.clickPrompt('Trigger');

                // Search prompt now open — the player has viewed their own deck, which
                // triggers the SearchDeckSystem reveal-info gate.
                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeTrue();
                expect(context.game.hasAvailableQuickSnapshot(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.RequestUndoAvailable);

                // Search prompt is left open; the test only cares about the gate firing.
                context.ignoreUnresolvedActionPhasePrompts = true;
            });
        });

        // ---------------------------------------------------------------------------
        // Reveal-info gate: ViewCardSystem — look at opponent hand
        // Card: dolores madrigal_hears everything
        // ---------------------------------------------------------------------------
        describe('Reveal-info gate: view opponent hand (ViewCardSystem)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dolores madrigal_hears everything'],
                        inkwell: 10
                    },
                    player2: {
                        hand: ['captain hook_forceful duelist', 'doc_bold knight']
                    },
                    enableConfirmationToUndo: true
                });
            });

            // TODO(P.8 follow-up): post-prompt-fix failure — (with Undo) variant; doloresMadrigalHearsEverything context ref null
            it('requires confirmation after viewing opponent hand — TODO(P.3 follow-up): card name / context key / setup builder mismatch — investigate', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.doloresMadrigalHearsEverything);
                context.player1.clickPrompt('Play Dolores Madrigal');

                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeTrue();
                expect(context.game.hasAvailableQuickSnapshot(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.RequestUndoAvailable);
            });
        });

        // ---------------------------------------------------------------------------
        // Reveal-info gate: DiscardCardsFromHandSystem (opponent discard from hand)
        // Card: ursula's trickery (opponent may discard a card from hand)
        // ---------------------------------------------------------------------------
        describe('Reveal-info gate: discard from opponent hand (DiscardCardsFromHandSystem)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['ursula\'s trickery'],
                        inkwell: 10
                    },
                    player2: {
                        hand: ['captain hook_forceful duelist', 'doc_bold knight']
                    },
                    enableConfirmationToUndo: true
                });
            });

            it('requires confirmation after making opponent discard from hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.ursulasTrickery);
                context.player1.clickPrompt('Play Ursula\'s Trickery');
                // Opponent discards a card (reveals hidden info)
                context.player2.clickCard(context.captainHookForcefulDuelist);

                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeTrue();
                expect(context.game.hasAvailableQuickSnapshot(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.RequestUndoAvailable);
            });
        });

        // ---------------------------------------------------------------------------
        // Reveal-info gate: DiscardFromDeckSystem
        // Card: dale_mischievous ranger — [NUTS ABOUT PRANKS] optional discardFromDeck(3)
        // then choose a character for -3 strength (DiscardFromDeckSystem flags the snapshot).
        // ---------------------------------------------------------------------------
        describe('Reveal-info gate: discard from own deck (DiscardFromDeckSystem)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dale_mischievous ranger'],
                        inkwell: 5,
                        deck: [
                            'doc_bold knight',
                            'gaston_arrogant hunter',
                            'robin hood_archery contestant',
                            'doc_bold knight'
                        ]
                    },
                    player2: {
                        character: ['captain hook_forceful duelist']
                    },
                    enableConfirmationToUndo: true
                });
            });

            undoIt('requires confirmation after discarding from own deck', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.daleMischievousRanger);
                context.player1.clickPrompt('Play Dale');

                context.player1.clickPrompt('Trigger');
                context.player1.clickCard(context.captainHookForcefulDuelist);

                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeTrue();
                expect(context.game.hasAvailableQuickSnapshot(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.RequestUndoAvailable);
            });
        });

        // ---------------------------------------------------------------------------
        // Reveal-info gate: RandomSelectionSystem
        // Card: mufasa_ruler of pride rock (random ink return on play)
        // ---------------------------------------------------------------------------
        describe('Reveal-info gate: random selection (RandomSelectionSystem)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mufasa_ruler of pride rock'],
                        inkwell: 10
                    },
                    enableConfirmationToUndo: true
                });
            });

            it('requires confirmation after a random selection effect — TODO(P.3 follow-up): card name / context key / setup builder mismatch — investigate', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.mufasaRulerOfPrideRock);
                context.player1.clickPrompt('Play Mufasa');

                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeTrue();
                expect(context.game.hasAvailableQuickSnapshot(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.RequestUndoAvailable);
            });
        });

        // ---------------------------------------------------------------------------
        // Reveal-info gate: opponent prompted to choose (UiPrompt reveal hook)
        // Card: ursula's trickery — prompts opponent to choose which card to discard
        // ---------------------------------------------------------------------------
        describe('Reveal-info gate: opponent prompted to make a choice (UiPrompt)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['ursula\'s trickery'],
                        inkwell: 10
                    },
                    player2: {
                        hand: ['captain hook_forceful duelist']
                    },
                    enableConfirmationToUndo: true
                });
            });

            // The UiPrompt reveal hook (UiPrompt.setRollbackConfirmation) fires when the
            // prompt CLOSES (in cleanup, after setCurrentOpenPrompt(previousPrompt)) — not
            // when it opens. So the flag is set only after the opponent answers. We assert
            // post-answer here; the timing is by design.
            it('requires confirmation when opponent has resolved a prompted choice', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.ursulasTrickery);
                context.player1.clickPrompt('Play Ursula\'s Trickery');
                // Opponent answers the discard prompt — UiPrompt.setRollbackConfirmation
                // flags the active player's snapshot as the prompt closes.
                context.player2.clickCard(context.captainHookForcefulDuelist);

                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeTrue();
                expect(context.game.hasAvailableQuickSnapshot(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.RequestUndoAvailable);
            });
        });

        // ---------------------------------------------------------------------------
        // State gate: opponent has acted since the snapshot
        // After opponent plays a card the active player's rollback requires confirmation
        // ---------------------------------------------------------------------------
        describe('State gate: opponent action since snapshot', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    },
                    player2: {
                        hand: ['doc_bold knight'],
                        inkwell: 5
                    },
                    enableConfirmationToUndo: true
                });
            });

            // Lorcana flow: each player has their own turn (no alternating actions).
            // To exercise "opponent action since snapshot" the active player must finish
            // their turn first; then the opponent takes their action; then we measure the
            // confirmation requirement from the original active player's perspective.
            it('requires confirmation when opponent has acted since the snapshot', function () {
                const { context } = contextRef;

                // Player1 plays a card, landing on a snapshot.
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                // Player1 passes, ending their turn; player2 becomes active.
                context.player1.passAction();

                // Player2 takes an action — this is the opponent activity that should
                // require confirmation when player1 later asks to undo their play.
                context.player2.clickCard(context.docBoldKnight);
                context.player2.clickPrompt('Play Doc');

                // Rollback from player1's perspective now crosses an opponent action.
                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeTrue();
            });
        });

        // ---------------------------------------------------------------------------
        // Limit gate: PerGameUndoLimit(1) exhaustion
        // ---------------------------------------------------------------------------
        describe('Limit gate: PerGameUndoLimit(1) — first undo free, second requires confirmation', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist', 'doc_bold knight'],
                        inkwell: 10
                    },
                    enableConfirmationToUndo: true
                });
            });

            it('first undo is free; second undo requires opponent confirmation', function () {
                const { context } = contextRef;

                // First action
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                // Undo is free (within PerGameUndoLimit(1))
                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeFalse();
                expect(context.game.hasAvailableQuickSnapshot(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.FreeUndoAvailable);

                contextRef.snapshot.quickRollback(context.player1Object.id);
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');

                // Second action
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');

                // Limit reached — next undo requires confirmation
                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeTrue();
                expect(context.game.hasAvailableQuickSnapshot(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.RequestUndoAvailable);
            });
        });

        // ---------------------------------------------------------------------------
        // Post-game-end block
        // TODO(P.3 follow-up): post-game-end undo block is enforced at the socket layer
        // (Lobby.onGameMessage winnerNames > 0 early-exit), not in Game.rollbackToSnapshot.
        // Testing it requires a Lobby-level integration harness, not the GameFlowWrapper.
        // Game.rollbackToSnapshot post-game-end queues UndoConfirmationPrompt because
        // endGame flags every snapshot via setRequiresConfirmationToRollbackCurrentSnapshot.
        // ---------------------------------------------------------------------------
        describe('Post-game-end block', function () {
            // The lobby socket layer (Lobby.onGameMessage winnerNames > 0 early-exit) is what
            // actually blocks post-game-end undo in production. At the Game layer alone, calling
            // rollbackToSnapshot post-game-end queues an UndoConfirmationPrompt because endGame
            // flags every snapshot via setRequiresConfirmationToRollbackCurrentSnapshot. So this
            // test asserts the GAME-layer post-game-end behavior: the snapshot is flagged for
            // confirmation. The hard "no undo at all" guarantee is the lobby's responsibility.
            it('endGame flags the current snapshot as requiresConfirmationToRollback', function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    },
                    enableConfirmationToUndo: true
                }).then(function () {
                    const { context } = contextRef;
                    context.ignoreUnresolvedActionPhasePrompts = true;

                    // Force game end via lore threshold
                    context.player1Object.lore = 20;
                    context.game.checkWinCondition();

                    expect(context.game.winnerNames.length).toBeGreaterThan(0);
                    // After endGame, undo from the active player requires opponent confirmation.
                    expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeTrue();
                });
            });
        });

        // ---------------------------------------------------------------------------
        // UndoConfirmationPrompt — Allow branch
        // ---------------------------------------------------------------------------
        describe('UndoConfirmationPrompt: Allow — opponent accepts, rollback runs', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['second star to the right'],
                        inkwell: 10,
                        deck: ['captain hook_forceful duelist', 'doc_bold knight', 'robin hood_archery contestant',
                            'captain hook_forceful duelist', 'doc_bold knight']
                    },
                    player2: {
                        hand: ['captain hook_forceful duelist']
                    },
                    enableConfirmationToUndo: true
                });
            });

            it('Allow: state is restored after opponent approves the rollback', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.secondStarToTheRight);
                context.player1.clickPrompt('Play Second Star to the Right');
                context.player1.clickPrompt('You Draw');

                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeTrue();

                contextRef.snapshot.quickRollback(context.player1Object.id);

                context.player2.clickPrompt('Allow');
                context.game.continue();

                expect(context.game.undoConfirmationOpen).toBeFalse();
                expect(context.secondStarToTheRight).toBeInZone('hand');
            });
        });

        // ---------------------------------------------------------------------------
        // UndoConfirmationPrompt — Deny branch
        // ---------------------------------------------------------------------------
        describe('UndoConfirmationPrompt: Deny — opponent denies, action stays in place', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['second star to the right'],
                        inkwell: 10,
                        deck: ['captain hook_forceful duelist', 'doc_bold knight', 'robin hood_archery contestant',
                            'captain hook_forceful duelist', 'doc_bold knight']
                    },
                    player2: {
                        hand: ['captain hook_forceful duelist']
                    },
                    enableConfirmationToUndo: true
                });
            });

            it('Deny: action remains in place and undoConfirmationOpen becomes false', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.secondStarToTheRight);
                context.player1.clickPrompt('Play Second Star to the Right');
                context.player1.clickPrompt('You Draw');

                expect(contextRef.snapshot.quickRollbackRequiresConfirmation(context.player1Object.id)).toBeTrue();

                contextRef.snapshot.quickRollback(context.player1Object.id);

                context.player2.clickPrompt('Deny');
                context.game.continue();

                expect(context.game.undoConfirmationOpen).toBeFalse();
                // Song was played and resolved — it should be in discard
                expect(context.secondStarToTheRight).toBeInZone('discard');
            });
        });

        // ---------------------------------------------------------------------------
        // UndoConfirmationPrompt — Deny and Block Requests branch
        // After two denies the third prompt should offer "Deny and Block Requests".
        // Selecting it sets undoRequestsBlocked and subsequent requests return false.
        // ---------------------------------------------------------------------------
        describe('UndoConfirmationPrompt: Deny and Block Requests', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['second star to the right'],
                        inkwell: 10,
                        deck: ['captain hook_forceful duelist', 'doc_bold knight', 'robin hood_archery contestant',
                            'captain hook_forceful duelist', 'doc_bold knight']
                    },
                    player2: {
                        hand: ['captain hook_forceful duelist']
                    },
                    enableConfirmationToUndo: true
                });
            });

            it('after two denies the block option appears; selecting it blocks subsequent requests', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.secondStarToTheRight);
                context.player1.clickPrompt('Play Second Star to the Right');
                context.player1.clickPrompt('You Draw');

                expect(contextRef.snapshot.availableQuickSnapshotState(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.RequestUndoAvailable);

                // First request — deny (block option not yet offered)
                contextRef.snapshot.quickRollback(context.player1Object.id);
                context.player2.clickPrompt('Deny');
                context.game.continue();

                // Second request — deny (block option not yet offered)
                expect(contextRef.snapshot.availableQuickSnapshotState(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.RequestUndoAvailable);
                contextRef.snapshot.quickRollback(context.player1Object.id);
                context.player2.clickPrompt('Deny');
                context.game.continue();

                // Third request — "Deny and Block Requests" is now available
                expect(contextRef.snapshot.availableQuickSnapshotState(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.RequestUndoAvailable);
                contextRef.snapshot.quickRollback(context.player1Object.id);
                context.player2.clickPrompt('Deny and Block Requests');
                context.game.continue();

                // Requests are now blocked
                expect(contextRef.snapshot.availableQuickSnapshotState(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.UndoRequestsBlocked);

                const result = contextRef.snapshot.rollbackToSnapshot(
                    { type: 'quick', playerId: context.player1Object.id },
                    context.player1Object.id
                );
                expect(result).toBeFalse();
            });
        });

        // -------------------------------------------------------------------------
        // Suppress no-op undo at start of Action phase (round 2+).
        // Beginning phase = Ready → Set → Draw. Draw isn't snapshotted; Set has no
        // quick snapshot; Ready has a StartOfPhase quick snapshot. Without this
        // gate, the active player's first undo of the turn would target
        // StartOfReady and replay the deterministic Ready→Set→Draw sequence,
        // landing at the same state — a confusing no-op surfaced as
        // RequestUndoAvailable.
        // -------------------------------------------------------------------------
        describe('No-op undo at start of Action phase is suppressed', function () {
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
                    },
                    enableConfirmationToUndo: true
                });
            });

            it('reports NoSnapshotAvailable for the active player at the start of round 2 Action phase', function () {
                const { context } = contextRef;

                // End round 1 (which skips Ready/Set/Draw); round 2 runs the full
                // Beginning phase, landing the active player at start of Action
                // with no actions yet.
                context.player1.passAction();
                context.player2.passAction();
                expect(context.game.roundNumber).toBe(2);
                expect(context.game.currentPhase).toBe(PhaseName.Action);

                // Previous quick snapshot would point to StartOfReady — but
                // rolling back replays a deterministic Ready→Set→Draw and lands
                // at the same state, so the engine suppresses the undo entirely.
                expect(contextRef.snapshot.availableQuickSnapshotState(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.NoSnapshotAvailable);
            });

            it('reports a non-suppressed state again after the active player takes their first action in round 2', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.passAction();
                expect(context.game.roundNumber).toBe(2);

                // Sanity: suppression applies BEFORE the first action.
                expect(contextRef.snapshot.availableQuickSnapshotState(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.NoSnapshotAvailable);

                // First action of round 2: ink a card (no hidden-info reveal).
                context.player1.clickCard('captain hook_forceful duelist');
                context.player1.clickPrompt('Ink');

                // Now the active player should have a free undo of their action.
                expect(contextRef.snapshot.availableQuickSnapshotState(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.FreeUndoAvailable);
            });
        });

        // -------------------------------------------------------------------------
        // Suppression must NOT fire when a Beginning-phase trigger prompted the
        // active player (e.g. Donald Duck "Perfect Gentleman"'s onSetPhase optional
        // draw). Rolling back to StartOfReady is meaningful here — the replay
        // re-fires the trigger and gives the player another shot at the choice.
        // -------------------------------------------------------------------------
        describe('Start-of-Action undo stays available when a Beginning-phase trigger prompted the player', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['donald duck_perfect gentleman'],
                        inkwell: 5
                    },
                    player2: {
                        hand: ['stitch_carefree surfer']
                    },
                    enableConfirmationToUndo: true
                });
            });

            it('does not suppress when Donald Duck Perfect Gentleman triggers at start of round 2', function () {
                const { context } = contextRef;

                // End round 1 → Beginning phase of round 2 fires Donald's onSetPhase trigger.
                context.player1.passAction();
                context.player2.passAction();

                // Player 1 takes the draw.
                expect(context.player1).toHaveEnabledPromptButton('Trigger');
                context.player1.clickPrompt('Trigger');

                // Player 2 declines.
                expect(context.player2).toHaveEnabledPromptButton('Pass');
                context.player2.clickPrompt('Pass');

                expect(context.game.roundNumber).toBe(2);
                expect(context.game.currentPhase).toBe(PhaseName.Action);

                // Suppression must NOT fire — the Beginning-phase prompt makes the
                // start-of-Action undo meaningful (replay re-fires Donald's trigger).
                expect(contextRef.snapshot.availableQuickSnapshotState(context.player1Object.id))
                    .not.toBe(QuickUndoAvailableState.NoSnapshotAvailable);
            });

            it('hides undo while Donald Duck\'s Set-phase prompt is open (no flicker for either player)', function () {
                const { context } = contextRef;

                // End round 1; pipeline pauses mid-Set on Donald's "Draw a card?" prompt.
                context.player1.passAction();
                context.player2.passAction();

                expect(context.game.currentPhase).toBe(PhaseName.Set);

                // Both players hidden while the Beginning phase is running — this is
                // the gate that prevents the appear-disappear flicker on round-end pass.
                expect(contextRef.snapshot.availableQuickSnapshotState(context.player1Object.id))
                    .toBe(QuickUndoAvailableState.NoSnapshotAvailable);
                expect(contextRef.snapshot.availableQuickSnapshotState(context.player2Object.id))
                    .toBe(QuickUndoAvailableState.NoSnapshotAvailable);
            });
        });
    });
});
