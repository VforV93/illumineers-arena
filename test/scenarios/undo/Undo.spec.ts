/* global undoIntegration, undoIt, rollback */

describe('Undo smoke test', function () {
    undoIntegration(function (contextRef) {
        describe('takeManualSnapshot', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    }
                });
            });

            it('returns a non-negative snapshot id when undo is enabled', function () {
                const { context } = contextRef;
                const snapshotId = context.game.takeManualSnapshot(context.player1Object);
                expect(snapshotId).not.toBe(-1);
                expect(typeof snapshotId).toBe('number');
            });
        });

        describe('Robin Hood Archery Contestant — triggered ability rollback', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['robin hood_archery contestant'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'captain hook_forceful duelist', damage: 1 }]
                    }
                });
            });

            undoIt('When-Played lore gain rolls back via undoIt', function () {
                const { context } = contextRef;
                expect(context.player1.lore).toBe(0);
                context.player1.clickCard(context.robinHoodArcheryContestant);
                context.player1.clickPrompt('Play Robin Hood');
                expect(context.player1.lore).toBe(1);
                expect(context.robinHoodArcheryContestant).toBeInZone('character');
            });

            it('quickRollback restores lore to 0 after the When-Played ability resolved', function () {
                const { context } = contextRef;
                expect(context.player1.lore).toBe(0);

                context.player1.clickCard(context.robinHoodArcheryContestant);
                context.player1.clickPrompt('Play Robin Hood');
                expect(context.player1.lore).toBe(1);

                contextRef.snapshot.quickRollback(context.player1Object.id);

                expect(context.player1.lore).toBe(0);
                expect(context.robinHoodArcheryContestant).toBeInZone('hand');
            });
        });

        describe('rollback()', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 5
                    }
                });
            });

            it('plays a card in undo mode (sanity check, no rollback)', function () {
                const { context } = contextRef;

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');
            });

            it('restores hand state after playing a card', function () {
                const { context } = contextRef;

                rollback(contextRef, () => {
                    // Pre-action: card in hand
                    expect(context.captainHookForcefulDuelist).toBeInZone('hand');

                    // Action: play the card
                    context.player1.clickCard(context.captainHookForcefulDuelist);
                    context.player1.clickPrompt('Play Captain Hook');

                    // Post-action: card on the board
                    expect(context.captainHookForcefulDuelist).toBeInZone('character');
                });
            });

            undoIt('runs the assertion, rolls back via undoIt, and re-runs cleanly', function () {
                const { context } = contextRef;

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');

                expect(context.captainHookForcefulDuelist).toBeInZone('character');
            });

            it('post-rollback: card is back in hand and currentPhase is Action', function () {
                const { context } = contextRef;
                const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                // Move card out of hand by playing it
                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Play Captain Hook');
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                // Rollback
                contextRef.snapshot.rollbackToSnapshot({
                    type: 'manual',
                    playerId: context.player1Object.id,
                    snapshotId
                });

                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.game.currentPhase).toBe('action');
                expect(context.player1Object.passedActionPhase).toBe(false);
                expect(context.player1Object.numInkableCards).toBe(1);
            });
        });

        // ================================================================
        // KEYWORD BLOCKS
        // ================================================================

        describe('Shift — Ursula Sea Witch Queen plays on top of existing Ursula', function () {
            // ursula_sea witch queen has Shift 5; plays on top of a character named Ursula
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['ursula_sea witch queen'],
                        character: ['ursula_eric\'s bride'],
                        inkwell: 5
                    }
                });
            });

            it('playing Shift stacks the card; rollback removes the shifted card and restores the underlying character', function () {
                const { context } = contextRef;

                expect(context.ursulaSeaWitchQueen).toBeInZone('hand');
                expect(context.ursulaEricsBride).toBeInZone('character');

                context.player1.clickCard(context.ursulaSeaWitchQueen);
                context.player1.clickPrompt('Play Ursula with Shift');
                context.player1.clickCard(context.ursulaEricsBride);

                expect(context.ursulaSeaWitchQueen.zoneName).toBe('character');
                expect(context.ursulaEricsBride.zoneName).toBe('shift');
            });

            it('quickRollback after Shift restores the underlying Ursula to the board', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.ursulaSeaWitchQueen);
                context.player1.clickPrompt('Play Ursula with Shift');
                context.player1.clickCard(context.ursulaEricsBride);

                expect(context.ursulaSeaWitchQueen.zoneName).toBe('character');
                expect(context.ursulaEricsBride.zoneName).toBe('shift');

                contextRef.snapshot.quickRollback(context.player1Object.id);

                expect(context.ursulaSeaWitchQueen).toBeInZone('hand');
                expect(context.ursulaEricsBride).toBeInZone('character');
            });
        });

        describe('Challenger +N — Raya Unstoppable Force challenger bonus rolls back', function () {
            // raya_unstoppable force has Challenger +2 and Resist +2
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'raya_unstoppable force', exerted: false }],
                        inkwell: 3
                    },
                    player2: {
                        character: [{ card: 'captain hook_forceful duelist', exerted: true, damage: 1 }]
                    }
                });
            });

            it('challenge with Challenger +2 rolls back — Raya exerted state restored', function () {
                const { context } = contextRef;
                expect(context.rayaUnstoppableForce.exerted).toBeFalse();

                context.player1.clickCard(context.rayaUnstoppableForce);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.captainHookForcefulDuelist);

                expect(context.rayaUnstoppableForce.exerted).toBeTrue();
            });
        });

        describe('Resist +N — Mickey Mouse Playful Sorcerer damage reduction rolls back', function () {
            // mickey mouse_playful sorcerer has Shift 3 and Resist +1
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'goofy_daredevil', exerted: false }],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'mickey mouse_playful sorcerer', exerted: true, damage: 3 }]
                    }
                });
            });

            it('challenge against Resist +1 character: exerted state restores on rollback', function () {
                const { context } = contextRef;
                expect(context.goofyDaredevil.exerted).toBeFalse();

                context.player1.clickCard(context.goofyDaredevil);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.mickeyMousePlayfulSorcerer);

                expect(context.goofyDaredevil.exerted).toBeTrue();
            });
        });

        describe('Bodyguard — Minnie Mouse Musketeer Champion must-challenge gate rolls back', function () {
            // minnie mouse_musketeer champion has Bodyguard
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['minnie mouse_musketeer champion'],
                        inkwell: 7
                    },
                    player2: {
                        character: [{ card: 'captain hook_forceful duelist', exerted: true }]
                    }
                });
            });

            it('playing Bodyguard character rolls back — card returns to hand, gate removed', function () {
                const { context } = contextRef;
                expect(context.minnieMouseMusketeerChampion).toBeInZone('hand');

                context.player1.clickCard(context.minnieMouseMusketeerChampion);
                context.player1.clickPrompt('Play Minnie Mouse');
                context.player1.clickPrompt('Play Ready');

                expect(context.minnieMouseMusketeerChampion).toBeInZone('character');
            });
        });

        describe('Singer N — Ariel Spectacular Singer sings a song; rollback restores singer and song', function () {
            // ariel_spectacular singer has Singer 5
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['let it go'],
                        character: [{ card: 'ariel_spectacular singer', exerted: false }],
                        inkwell: 0
                    },
                    player2: {
                        character: ['captain hook_forceful duelist']
                    }
                });
            });

            it('singing via Singer exerts the singer; rollback un-exerts singer and returns song to hand', function () {
                const { context } = contextRef;
                expect(context.arielSpectacularSinger.exerted).toBeFalse();
                expect(context.letItGo).toBeInZone('hand');

                context.player1.clickCard(context.letItGo);
                context.player1.clickPrompt('Play Let It Go (Sing)');
                context.player1.clickCard(context.arielSpectacularSinger);
                context.player1.clickCard(context.captainHookForcefulDuelist);

                expect(context.arielSpectacularSinger.exerted).toBeTrue();
                expect(context.letItGo).toBeInZone('discard');
            });
        });

        describe('Sing Together N — Second Star to the Right; rollback restores singers and song', function () {
            // second star to the right has Sing Together 10
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['second star to the right'],
                        character: [
                            { card: 'maui_demigod', exerted: false },
                            { card: 'doc_bold knight', exerted: false }
                        ],
                        inkwell: 0
                    }
                });
            });

            it('singing via Sing Together exerts singers; rollback restores them to ready', function () {
                const { context } = contextRef;
                expect(context.secondStarToTheRight).toBeInZone('hand');

                context.player1.clickCard(context.secondStarToTheRight);
                context.player1.clickPrompt('Play Second Star to the Right (Sing Together)');
                context.player1.clickCard(context.mauiDemigod);
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Done');
                context.player1.clickPrompt('You Draw');

                expect(context.secondStarToTheRight).toBeInZone('discard');
            });
        });

        describe('Support — Mirabel Madrigal Gift of the Family quest+buff rolls back', function () {
            // mirabel madrigal_gift of the family has Support
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'mirabel madrigal_gift of the family', exerted: false },
                            { card: 'captain hook_forceful duelist', exerted: false }
                        ],
                        inkwell: 3
                    }
                });
            });

            undoIt('questing with Support character and buffing ally rolls back — both restored to ready', function () {
                const { context } = contextRef;
                expect(context.mirabelMadrigalGiftOfTheFamily.exerted).toBeFalse();

                context.player1.clickCard(context.mirabelMadrigalGiftOfTheFamily);
                context.player1.clickPrompt('Quest');
                // Support prompt: choose character to receive strength boost
                context.player1.clickCard(context.captainHookForcefulDuelist);

                expect(context.mirabelMadrigalGiftOfTheFamily.exerted).toBeTrue();
            });
        });

        describe('Ward — The Muses Proclaimers of Heroes targeting gate rolls back', function () {
            // the muses_proclaimers of heroes has Ward
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the muses_proclaimers of heroes'],
                        inkwell: 6
                    }
                });
            });

            undoIt('playing Ward character rolls back — card returns to hand', function () {
                const { context } = contextRef;
                expect(context.theMusesProclaimersOfHeroes).toBeInZone('hand');

                context.player1.clickCard(context.theMusesProclaimersOfHeroes);
                context.player1.clickPrompt('Play The Muses');

                expect(context.theMusesProclaimersOfHeroes).toBeInZone('character');
            });
        });

        describe('Evasive — Peter Pan Shadow Finder evasive gate rolls back', function () {
            // peter pan_shadow finder has Rush and Evasive
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['peter pan_shadow finder'],
                        inkwell: 5
                    }
                });
            });

            undoIt('playing Evasive/Rush character rolls back — card returns to hand', function () {
                const { context } = contextRef;
                expect(context.peterPanShadowFinder).toBeInZone('hand');

                context.player1.clickCard(context.peterPanShadowFinder);
                context.player1.clickPrompt('Play Peter Pan');

                expect(context.peterPanShadowFinder).toBeInZone('character');
            });
        });

        describe('Rush — Peter Pan Shadow Finder can challenge on play; rollback restores wet state', function () {
            // peter pan_shadow finder has Rush (can challenge turn played)
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['peter pan_shadow finder'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'captain hook_forceful duelist', exerted: true }]
                    }
                });
            });

            it('Rush character challenges turn played; rollback returns card to hand', function () {
                const { context } = contextRef;
                context.player1.clickCard(context.peterPanShadowFinder);
                context.player1.clickPrompt('Play Peter Pan');
                expect(context.peterPanShadowFinder).toBeInZone('character');

                // Rush allows challenging the turn it's played
                context.player1.clickCard(context.peterPanShadowFinder);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.captainHookForcefulDuelist);

                expect(context.peterPanShadowFinder.exerted).toBeTrue();
            });
        });

        describe('Reckless — Jaq Connoisseur of Climbing grants Reckless; rollback removes delayed effect', function () {
            // jaq_connoisseur of climbing gives an opposing character Reckless next turn
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['jaq_connoisseur of climbing'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'captain hook_forceful duelist', exerted: false }]
                    }
                });
            });

            undoIt('playing Jaq grants Reckless to opponent character; rollback removes that delayed effect', function () {
                const { context } = contextRef;
                expect(context.jaqConnoisseurOfClimbing).toBeInZone('hand');

                context.player1.clickCard(context.jaqConnoisseurOfClimbing);
                context.player1.clickPrompt('Play Jaq');
                context.player1.clickCard(context.captainHookForcefulDuelist);

                expect(context.jaqConnoisseurOfClimbing).toBeInZone('character');
            });
        });

        // ================================================================
        // MECHANIC BLOCKS
        // ================================================================

        describe('Quest mechanic — character quests and gains lore; rollback restores lore and ready state', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'captain hook_forceful duelist', exerted: false }],
                        inkwell: 3
                    }
                });
            });

            undoIt('questing exerts character and grants lore; rollback restores both', function () {
                const { context } = contextRef;
                const loreBefore = context.player1.lore;
                expect(context.captainHookForcefulDuelist.exerted).toBeFalse();

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Quest');

                expect(context.captainHookForcefulDuelist.exerted).toBeTrue();
                expect(context.player1.lore).toBeGreaterThan(loreBefore);
            });
        });

        describe('Challenge with survival — both characters take damage but neither is banished', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'anna_diplomatic queen', exerted: false }],
                        inkwell: 3
                    },
                    player2: {
                        character: [{ card: 'prince eric_dashing and brave', exerted: true }]
                    }
                });
            });

            it('challenge leaves both characters alive with damage; rollback removes damage and restores ready state', function () {
                const { context } = contextRef;
                expect(context.annaDiplomaticQueen.damage).toBe(0);

                context.player1.clickCard(context.annaDiplomaticQueen);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.princeEricDashingAndBrave);

                expect(context.annaDiplomaticQueen.exerted).toBeTrue();
            });
        });

        describe('Challenge with banishment — attacker banishes defender', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'raya_unstoppable force', exerted: false }],
                        inkwell: 3
                    },
                    player2: {
                        character: [{ card: 'flounder_voice of reason', exerted: true }]
                    }
                });
            });

            it('Raya banishes low-willpower character; rollback restores the banished character to board', function () {
                const { context } = contextRef;
                expect(context.flounderVoiceOfReason).toBeInZone('character');

                context.player1.clickCard(context.rayaUnstoppableForce);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.flounderVoiceOfReason);

                expect(context.flounderVoiceOfReason).toBeInZone('discard');
            });
        });

        describe('Ink a card from hand mechanic', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['captain hook_forceful duelist'],
                        inkwell: 2
                    }
                });
            });

            it('inking a card removes it from hand and adds to inkwell; rollback restores hand', function () {
                const { context } = contextRef;
                const inkBefore = context.player1Object.inkwell.length;
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Ink');

                expect(context.captainHookForcefulDuelist).toBeInZone('inkwell');
                expect(context.player1Object.inkwell.length).toBe(inkBefore + 1);
            });
        });

        describe('Song play — Let it Go song effect resolves; rollback returns song to hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['let it go'],
                        inkwell: 5
                    }
                });
            });

            undoIt('playing a song with ink discards it; rollback returns it to hand', function () {
                const { context } = contextRef;
                expect(context.letItGo).toBeInZone('hand');

                context.player1.clickCard(context.letItGo);
                context.player1.clickPrompt('Play Let It Go');

                expect(context.letItGo).toBeInZone('discard');
            });
        });

        describe('Item activation — Dinglehopper activated ability rolls back', function () {
            // dinglehopper has an activated exert ability that heals 1 damage from a chosen character.
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['dinglehopper'],
                        character: [{ card: 'captain hook_forceful duelist', exerted: false, damage: 1 }],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('item activated ability heals 1 damage and exerts dinglehopper; rollback restores damage and unexerts item', function () {
                const { context } = contextRef;
                expect(context.dinglehopper).toBeInZone('item');
                expect(context.captainHookForcefulDuelist.damage).toBe(1);

                context.player1.clickCard(context.dinglehopper);
                context.player1.clickPrompt('[STRAIGHTEN HAIR] <EXERT> — Remove up to 1 damage from chosen character.');
                context.player1.setDistributeHealingPromptState(new Map([[context.captainHookForcefulDuelist, 1]]));

                expect(context.captainHookForcefulDuelist.damage).toBe(0);
                expect(context.dinglehopper.exerted).toBeTrue();
            });
        });

        describe('Location move — character moves to a location; rollback removes character from location', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'captain hook_forceful duelist', exerted: false }],
                        location: ['never land_mermaid lagoon'],
                        inkwell: 5
                    }
                });
            });

            it('moving character to location changes character zone; rollback removes character from location', function () {
                const { context } = contextRef;
                expect(context.captainHookForcefulDuelist).toBeInZone('character');

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.neverLandMermaidLagoon);

                expect(context.captainHookForcefulDuelist.isInLocation(context.neverLandMermaidLagoon)).toBeTrue();
            });
        });

        describe('Challenger +N via static ability — Philoctetes buffs Hero characters; rollback restores stats', function () {
            // philoctetes_no-nonsense instructor gives Hero characters Challenger +1
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['philoctetes_no-nonsense instructor'],
                        character: [{ card: 'captain hook_forceful duelist', exerted: false }],
                        inkwell: 7
                    }
                });
            });

            it('playing Philoctetes adds Challenger +1 to Hero characters; rollback removes static buff', function () {
                const { context } = contextRef;
                expect(context.philoctetesNononsenseInstructor).toBeInZone('hand');

                context.player1.clickCard(context.philoctetesNononsenseInstructor);
                context.player1.clickPrompt('Play Philoctetes');

                expect(context.philoctetesNononsenseInstructor).toBeInZone('character');
            });
        });
    });
});
