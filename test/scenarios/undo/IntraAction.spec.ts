/* global undoIntegration, undoIt */

import { SnapshotType, WildcardZoneName } from '../../../server/game/core/Constants';
import type { ICharacterCard } from '../../../server/game/core/card/propertyMixins/CharacterProperties';

describe('IntraAction — mid-action rollback', function () {
    undoIntegration(function (contextRef) {
        // -------------------------------------------------------------------------
        // Block 1: Mid-challenge rollback — challenger banishes defender
        // raya_unstoppable force: str=3, will=6, Challenger+2, Resist+2
        //   → str=5 while challenging; Resist reduces incoming damage by 2
        // flounder_voice of reason: str=2, will=2
        //   Raya str=5 >= Flounder will=2 → Flounder banished
        //   Flounder str=2 vs Raya will=6 → Raya survives; Resist absorbs all 2 dmg
        // Optional "YOU GAVE IT YOUR BEST" draw — Pass so the window closes cleanly.
        // Use string click targets + findCardByName so post-undo Card lookups stay valid.
        // -------------------------------------------------------------------------
        describe('block 1 — mid-challenge rollback: challenger banishes defender, rollback restores both', function () {
            undoIt('challenger exerted and defender banished; rollback restores defender to board and challenger to ready', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [{ card: 'raya_unstoppable force', exerted: false }],
                            inkwell: 3
                        },
                        player2: {
                            character: [{ card: 'flounder_voice of reason', exerted: true }]
                        }
                    })
                    .then(function () {
                        const { context } = contextRef;

                        const raya = context.player1.findCardByName('raya_unstoppable force', WildcardZoneName.Any) as ICharacterCard;
                        const flounder = context.player2.findCardByName('flounder_voice of reason', WildcardZoneName.Any);
                        expect(raya.exerted).toBeFalse();
                        expect(flounder).toBeInZone('character');

                        context.player1.clickCard('raya_unstoppable force');
                        context.player1.clickPrompt('Challenge');
                        context.player1.clickCard('flounder_voice of reason', undefined, 'opponent');

                        const flounderBanished = context.player2.findCardByName('flounder_voice of reason', WildcardZoneName.Any);
                        const rayaExerted = context.player1.findCardByName('raya_unstoppable force', WildcardZoneName.Any) as ICharacterCard;
                        expect(flounderBanished).toBeInZone('discard');
                        expect(rayaExerted.exerted).toBeTrue();
                        expect(rayaExerted.damage).toBe(0);

                        if (context.player1.currentPrompt().buttons.some((b) => b.text === 'Pass')) {
                            context.player1.clickPrompt('Pass');
                        }

                        contextRef.snapshot.quickRollback(context.player1Object.id);

                        const flounderRestored = context.player2.findCardByName('flounder_voice of reason', WildcardZoneName.Any);
                        const rayaRestored = context.player1.findCardByName('raya_unstoppable force', WildcardZoneName.Any) as ICharacterCard;
                        expect(flounderRestored).toBeInZone('character');
                        expect(rayaRestored.exerted).toBeFalse();
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block 2: Double-banishment challenge — both characters die
        // Lumiere (S1/W1) vs Sebastian (S1/W1): each deals lethal to the other.
        // -------------------------------------------------------------------------
        describe('block 2 — double-banishment challenge', function () {
            undoIt('both characters banished; rollback restores both to board', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [{ card: 'lumiere_nimble candelabra', exerted: false }],
                            inkwell: 3
                        },
                        player2: {
                            character: [{ card: 'sebastian_loyal crab', exerted: true }]
                        }
                    })
                    .then(function () {
                        const { context } = contextRef;

                        context.player1.clickCard('lumiere_nimble candelabra');
                        context.player1.clickPrompt('Challenge');
                        context.player1.clickCard('sebastian_loyal crab', undefined, 'opponent');

                        const lumiereDead = context.player1.findCardByName('lumiere_nimble candelabra', WildcardZoneName.Any);
                        const sebastianDead = context.player2.findCardByName('sebastian_loyal crab', WildcardZoneName.Any);
                        expect(lumiereDead).toBeInZone('discard');
                        expect(sebastianDead).toBeInZone('discard');

                        contextRef.snapshot.quickRollback(context.player1Object.id);

                        const lumiereRestored = context.player1.findCardByName('lumiere_nimble candelabra', WildcardZoneName.Any);
                        const sebastianRestored = context.player2.findCardByName('sebastian_loyal crab', WildcardZoneName.Any);
                        expect(lumiereRestored).toBeInZone('character');
                        expect(sebastianRestored).toBeInZone('character');
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block 3: Multi-cost resolution rollback (Sing Together — two exerts + draw choice)
        // Exercises undo across a single action with multiple player choices, not per-ink snapshots.
        // -------------------------------------------------------------------------
        describe('block 3 — Sing Together cost + resolution rolls back as a unit', function () {
            undoIt('Sing Together exerts both singers and resolves; rollback restores hand, board, and ready state', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['second star to the right'],
                            character: [
                                { card: 'maui_demigod', exerted: false },
                                { card: 'doc_bold knight', exerted: false }
                            ],
                            inkwell: 0,
                            deck: [
                                'captain hook_forceful duelist',
                                'doc_bold knight',
                                'robin hood_archery contestant',
                                'captain hook_forceful duelist',
                                'doc_bold knight'
                            ]
                        }
                    })
                    .then(function () {
                        const { context } = contextRef;

                        expect(context.secondStarToTheRight).toBeInZone('hand');

                        context.player1.clickCard('second star to the right');
                        context.player1.clickPrompt('Play Second Star to the Right (Sing Together)');
                        context.player1.clickCard('maui_demigod');
                        context.player1.clickCard('doc_bold knight');
                        context.player1.clickPrompt('Done');
                        context.player1.clickPrompt('You Draw');

                        expect(context.secondStarToTheRight).toBeInZone('discard');
                        const mauiPlayed = context.player1.findCardByName('maui_demigod', WildcardZoneName.Any) as ICharacterCard;
                        const docPlayed = context.player1.findCardByName('doc_bold knight', WildcardZoneName.Any) as ICharacterCard;
                        expect(mauiPlayed.exerted).toBeTrue();
                        expect(docPlayed.exerted).toBeTrue();

                        contextRef.snapshot.quickRollback(context.player1Object.id);

                        expect(context.secondStarToTheRight).toBeInZone('hand');
                        const mauiAfter = context.player1.findCardByName('maui_demigod', WildcardZoneName.Any) as ICharacterCard;
                        const docAfter = context.player1.findCardByName('doc_bold knight', WildcardZoneName.Any) as ICharacterCard;
                        expect(mauiAfter.exerted).toBeFalse();
                        expect(docAfter.exerted).toBeFalse();
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block 4: Mid-card-selection prompt rollback (Support — quest target not chosen)
        // -------------------------------------------------------------------------
        describe('block 4 — mid-card-selection prompt rollback', function () {
            undoIt('Support quest prompt is open; manual rollback restores ready Mirabel and clears selection', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                { card: 'mirabel madrigal_gift of the family', exerted: false },
                                { card: 'captain hook_forceful duelist', exerted: false }
                            ],
                            inkwell: 3
                        }
                    })
                    .then(function () {
                        const { context } = contextRef;

                        expect(context.mirabelMadrigalGiftOfTheFamily.exerted).toBeFalse();

                        context.player1.clickCard(context.mirabelMadrigalGiftOfTheFamily);
                        context.player1.clickPrompt('Quest');
                        expect(context.player1).toBeAbleToSelectExactly([context.captainHookForcefulDuelist]);

                        const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);
                        const rolledBack = contextRef.snapshot.rollbackToSnapshot({
                            type: SnapshotType.Manual,
                            playerId: context.player1Object.id,
                            snapshotId
                        });
                        expect(rolledBack).toBeTrue();

                        const mirabel = context.player1.findCardByName('mirabel madrigal_gift of the family', WildcardZoneName.Any) as ICharacterCard;
                        expect(mirabel.exerted).toBeFalse();
                        expect(context.player1.currentPrompt().promptTitle).not.toContain('Support');
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block 5: Multi-step when-played (optional discard + return) — undoIt replay
        // -------------------------------------------------------------------------
        describe('block 5 — mid-ability-resolution rollback', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['nana_canine caregiver', 'elsa_snow queen'],
                        character: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['captain hook_forceful duelist']
                    }
                });
            });

            undoIt('Nana when-played optional chain (discard + return) rolls back and replays cleanly', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight).toBeInZone('character');

                context.player1.clickCard(context.nanaCanineCaregiver);
                context.player1.clickPrompt('Play Nana');
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.docBoldKnight).toBeInZone('hand');
                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.nanaCanineCaregiver).toBeInZone('character');
            });
        });

        // -------------------------------------------------------------------------
        // Block 6: Damage-trigger chain (Mulan Elite Archer — Triple Shot optional after banish)
        // -------------------------------------------------------------------------
        describe('block 6 — damage-trigger mid-chain rollback', function () {
            undoIt('challenge banishes defender; optional Triple Shot declined; rollback restores defender', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [{ card: 'mulan_elite archer', exerted: false }],
                            inkwell: 10
                        },
                        player2: {
                            character: [
                                { card: 'captain hook_forceful duelist', exerted: true },
                                { card: 'flounder_voice of reason', exerted: true }
                            ]
                        }
                    })
                    .then(function () {
                        const { context } = contextRef;

                        context.player1.clickCard('mulan_elite archer');
                        context.player1.clickPrompt('Challenge');
                        context.player1.clickCard('captain hook_forceful duelist', undefined, 'opponent');

                        const hookBanished = context.player2.findCardByName('captain hook_forceful duelist', WildcardZoneName.Any);
                        expect(hookBanished).toBeInZone('discard');

                        if (context.player1.currentPrompt().buttons.some((b) => b.text === 'Pass')) {
                            context.player1.clickPrompt('Pass');
                        }

                        contextRef.snapshot.quickRollback(context.player1Object.id);

                        const hookRestored = context.player2.findCardByName('captain hook_forceful duelist', WildcardZoneName.Any);
                        const mulan = context.player1.findCardByName('mulan_elite archer', WildcardZoneName.Any) as ICharacterCard;
                        expect(hookRestored).toBeInZone('character');
                        expect(mulan.exerted).toBeFalse();
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block 7: Quick rollback after advancing to round 2 (Ready phase snapshots)
        // -------------------------------------------------------------------------
        describe('block 7 — quick rollback after round 2 advance', function () {
            undoIt('quick rollback returns a card played in round 2 back to hand', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['captain hook_forceful duelist'],
                            inkwell: 5
                        },
                        player2: {}
                    })
                    .then(function () {
                        const { context } = contextRef;

                        context.player1.passAction();
                        context.player2.passAction();
                        expect(context.game.roundNumber).toBe(2);

                        context.player1.clickCard(context.captainHookForcefulDuelist);
                        context.player1.clickPrompt('Play Captain Hook');
                        expect(context.captainHookForcefulDuelist).toBeInZone('character');

                        contextRef.snapshot.quickRollback(context.player1Object.id);

                        expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block 8a: Bodyguard — only Bodyguard legal challenge target; rollback restores mid-challenge
        // -------------------------------------------------------------------------
        describe('block 8a — Bodyguard must-challenge target', function () {
            undoIt('Bodyguard forces John Smith as target; rollback restores pre-challenge board state', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [{ card: 'raya_unstoppable force', exerted: false }],
                            inkwell: 7
                        },
                        player2: {
                            character: [
                                { card: 'john smith_undaunted protector', exerted: true },
                                { card: 'stitch_rock star', exerted: true }
                            ]
                        }
                    })
                    .then(function () {
                        const { context } = contextRef;

                        context.player1.clickCard('raya_unstoppable force');
                        context.player1.clickPrompt('Challenge');
                        context.player1.clickCard('john smith_undaunted protector', undefined, 'opponent');

                        const johnHit = context.player2.findCardByName('john smith_undaunted protector', WildcardZoneName.Any) as ICharacterCard;
                        const rayaHit = context.player1.findCardByName('raya_unstoppable force', WildcardZoneName.Any) as ICharacterCard;
                        expect(johnHit.damage).toBeGreaterThan(0);
                        expect(rayaHit.exerted).toBeTrue();

                        contextRef.snapshot.quickRollback(context.player1Object.id);

                        const johnAfter = context.player2.findCardByName('john smith_undaunted protector', WildcardZoneName.Any) as ICharacterCard;
                        const rayaAfter = context.player1.findCardByName('raya_unstoppable force', WildcardZoneName.Any) as ICharacterCard;
                        expect(johnAfter.damage).toBe(0);
                        expect(rayaAfter.exerted).toBeFalse();
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block 8b: Opponent-prompt action (Ursula's Trickery) — rollback replays opponent discard
        // -------------------------------------------------------------------------
        describe('block 8b — opponent-prompt effect rollback', function () {
            undoIt('opponent discards from hand; rollback restores trickery to hand and opponent card to hand', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['ursula\'s trickery'],
                            inkwell: 5
                        },
                        player2: {
                            hand: ['captain hook_forceful duelist', 'doc_bold knight']
                        }
                    })
                    .then(function () {
                        const { context } = contextRef;

                        context.player1.clickCard('ursula\'s trickery');
                        context.player1.clickPrompt('Play Ursula\'s Trickery');
                        context.player2.clickCard('captain hook_forceful duelist');

                        const hookDiscarded = context.player2.findCardByName('captain hook_forceful duelist', WildcardZoneName.Any);
                        expect(hookDiscarded).toBeInZone('discard');

                        contextRef.snapshot.quickRollback(context.player1Object.id);

                        const trickery = context.player1.findCardByName('ursula\'s trickery', WildcardZoneName.Any);
                        const hookBack = context.player2.findCardByName('captain hook_forceful duelist', WildcardZoneName.Any);
                        expect(trickery).toBeInZone('hand');
                        expect(hookBack).toBeInZone('hand');
                    });
            });
        });
    });
});
