/**
 * Tests that each keyword is correctly detected by the engine for both old-format
 * ("Keyword (...)" standalone line) and new-format ("<Keyword>" in angle brackets)
 * card text.
 */
describe('Keyword Detection', function () {
    integration(function (contextRef) {
        // ─────────────────────────────────────────────────────────────────
        // WARD
        // ─────────────────────────────────────────────────────────────────
        describe('Ward keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'the queen_cruelest of all',           // OLD: "Ward (...)"
                            'milo thatch_getting his hands dirty', // NEW: "<Ward>"
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Ward on old-format card', function () {
                const { context } = contextRef;
                expect(context.theQueenCruelestOfAll.hasSomeKeyword('ward')).toBe(true);
            });

            it('detects Ward on new-format card', function () {
                const { context } = contextRef;
                expect(context.miloThatchGettingHisHandsDirty.hasSomeKeyword('ward')).toBe(true);
            });
        });

        // ─────────────────────────────────────────────────────────────────
        // BODYGUARD
        // ─────────────────────────────────────────────────────────────────
        describe('Bodyguard keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'john smith_undaunted protector', // OLD: "Bodyguard (...)"
                            'rex_protective dinosaur',        // NEW: "<Bodyguard>"
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Bodyguard on old-format card', function () {
                const { context } = contextRef;
                expect(context.johnSmithUndauntedProtector.hasSomeKeyword('bodyguard')).toBe(true);
            });

            it('detects Bodyguard on new-format card', function () {
                const { context } = contextRef;
                expect(context.rexProtectiveDinosaur.hasSomeKeyword('bodyguard')).toBe(true);
            });
        });

        // ─────────────────────────────────────────────────────────────────
        // EVASIVE
        // ─────────────────────────────────────────────────────────────────
        describe('Evasive keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'markowski_space trooper',    // OLD: "Evasive (...)"
                            'bashful_riding the rails',   // NEW: "<Evasive>"
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Evasive on old-format card', function () {
                const { context } = contextRef;
                expect(context.markowskiSpaceTrooper.hasSomeKeyword('evasive')).toBe(true);
            });

            it('detects Evasive on new-format card', function () {
                const { context } = contextRef;
                expect(context.bashfulRidingTheRails.hasSomeKeyword('evasive')).toBe(true);
            });
        });

        // ─────────────────────────────────────────────────────────────────
        // RUSH
        // ─────────────────────────────────────────────────────────────────
        describe('Rush keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'lena sabrewing_rebellious teenager', // OLD: "Rush (...)"
                            'audrey ramirez_gutsy mechanic',      // NEW: "<Rush>"
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Rush on old-format card', function () {
                const { context } = contextRef;
                expect(context.lenaSabrewingRebelliousTeenager.hasSomeKeyword('rush')).toBe(true);
            });

            it('detects Rush on new-format card', function () {
                const { context } = contextRef;
                expect(context.audreyRamirezGutsyMechanic.hasSomeKeyword('rush')).toBe(true);
            });
        });

        // ─────────────────────────────────────────────────────────────────
        // RECKLESS
        // ─────────────────────────────────────────────────────────────────
        describe('Reckless keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'gaston_arrogant hunter',     // OLD: "Reckless (...)"
                            'jebidiah farnsworth_cookie', // NEW: "<Reckless>" (also has <Evasive>)
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Reckless on old-format card', function () {
                const { context } = contextRef;
                expect(context.gastonArrogantHunter.hasSomeKeyword('reckless')).toBe(true);
            });

            it('detects Reckless on new-format card', function () {
                const { context } = contextRef;
                expect(context.jebidiahFarnsworthCookie.hasSomeKeyword('reckless')).toBe(true);
            });
        });

        // ─────────────────────────────────────────────────────────────────
        // SUPPORT
        // ─────────────────────────────────────────────────────────────────
        describe('Support keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'anna_ice breaker',                   // OLD: "Support (...)"
                            'agustin madrigal_exceptionally kind', // NEW: "<Support>"
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Support on old-format card', function () {
                const { context } = contextRef;
                expect(context.annaIceBreaker.hasSomeKeyword('support')).toBe(true);
            });

            it('detects Support on new-format card', function () {
                const { context } = contextRef;
                expect(context.agustinMadrigalExceptionallyKind.hasSomeKeyword('support')).toBe(true);
            });
        });

        // ─────────────────────────────────────────────────────────────────
        // ALERT
        // ─────────────────────────────────────────────────────────────────
        describe('Alert keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'gigi_best in snow',       // OLD: "Alert (...)"
                            'syndrome_evil inventor',  // NEW: "<Alert>"
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Alert on old-format card', function () {
                const { context } = contextRef;
                expect(context.gigiBestInSnow.hasSomeKeyword('alert')).toBe(true);
            });

            it('detects Alert on new-format card', function () {
                const { context } = contextRef;
                expect(context.syndromeEvilInventor.hasSomeKeyword('alert')).toBe(true);
            });
        });

        // ─────────────────────────────────────────────────────────────────
        // CHALLENGER
        // ─────────────────────────────────────────────────────────────────
        describe('Challenger keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'captain hook_forceful duelist', // OLD: "Challenger +2 (...)"
                            'elinor_bespelled queen',        // NEW: "<Challenger> +2 (...)"
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Challenger on old-format card', function () {
                const { context } = contextRef;
                expect(context.captainHookForcefulDuelist.hasSomeKeyword('challenger')).toBe(true);
            });

            it('detects Challenger on new-format card', function () {
                const { context } = contextRef;
                expect(context.elinorBespelledQueen.hasSomeKeyword('challenger')).toBe(true);
            });
        });

        // ─────────────────────────────────────────────────────────────────
        // RESIST
        // ─────────────────────────────────────────────────────────────────
        describe('Resist keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'calhoun_marine sergeant',   // OLD: "Resist +1 (...)"
                            'fat cat_felonious feline',  // NEW: "<Resist> +1 (...)"
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Resist on old-format card', function () {
                const { context } = contextRef;
                expect(context.calhounMarineSergeant.hasSomeKeyword('resist')).toBe(true);
            });

            it('detects Resist on new-format card', function () {
                const { context } = contextRef;
                expect(context.fatCatFeloniousFeline.hasSomeKeyword('resist')).toBe(true);
            });
        });

        // ─────────────────────────────────────────────────────────────────
        // SINGER
        // ─────────────────────────────────────────────────────────────────
        describe('Singer keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'the troubadour_musical narrator', // OLD: "Singer 4 (...)"
                            'alan-a-dale_loyal bard',          // NEW: "<Singer> 4 (...)"
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Singer on old-format card', function () {
                const { context } = contextRef;
                expect(context.theTroubadourMusicalNarrator.hasSomeKeyword('singer')).toBe(true);
            });

            it('detects Singer on new-format card', function () {
                const { context } = contextRef;
                expect(context.alanadaleLoyalBard.hasSomeKeyword('singer')).toBe(true);
            });
        });

        // ─────────────────────────────────────────────────────────────────
        // SHIFT
        // ─────────────────────────────────────────────────────────────────
        describe('Shift keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'scrooge mcduck_cavern prospector',     // OLD: "Shift 4 (...)"
                            'alma madrigal_keeper of the flame',    // NEW: "<Shift> 3 {I} (...)"
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Shift on old-format card', function () {
                const { context } = contextRef;
                expect(context.scroogeMcduckCavernProspector.hasSomeKeyword('shift')).toBe(true);
            });

            it('detects Shift on new-format card', function () {
                const { context } = contextRef;
                expect(context.almaMadrigalKeeperOfTheFlame.hasSomeKeyword('shift')).toBe(true);
            });
        });

        // ─────────────────────────────────────────────────────────────────
        // VANISH  (no new-format cards exist in the dataset yet)
        // ─────────────────────────────────────────────────────────────────
        describe('Vanish keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'giant cobra_ghostly serpent', // OLD: "Vanish (...)"
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Vanish on old-format card', function () {
                const { context } = contextRef;
                expect(context.giantCobraGhostlySerpent.hasSomeKeyword('vanish')).toBe(true);
            });
        });

        // ─────────────────────────────────────────────────────────────────
        // BOOST  (no new-format cards exist in the dataset yet)
        // ─────────────────────────────────────────────────────────────────
        describe('Boost keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'jasmine_soothing princess', // OLD: "Boost 2 (...)"
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Boost on old-format card', function () {
                const { context } = contextRef;
                expect(context.jasmineSoothingPrincess.hasSomeKeyword('boost')).toBe(true);
            });
        });

        // ─────────────────────────────────────────────────────────────────
        // SING TOGETHER  (no new-format cards exist in the dataset yet)
        // ─────────────────────────────────────────────────────────────────
        describe('Sing Together keyword detection', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: [
                            'heads held high', // OLD: "Sing Together 6 (...)"
                        ],
                    },
                    player2: {},
                });
            });

            it('detects Sing Together on old-format card', function () {
                const { context } = contextRef;
                expect(context.headsHeldHigh.hasSomeKeyword('sing together')).toBe(true);
            });
        });
    });
});
