describe('The Headless Horseman - Terror Of Sleepy Hollow', function() {
    integration(function(contextRef) {
        describe('[LEAVES NO TRACE] ability - banish character with 2 or less damage when played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the headless horseman_terror of sleepy hollow'],
                        inkwell: 7
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', damage: 2 }]
                    }
                });
            });

            it('should banish an opposing character with exactly 2 damage', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight).toBeInZone('character');
                expect(context.docBoldKnight.damage).toBe(2);

                // Play The Headless Horseman
                context.player1.clickCard(context.theHeadlessHorsemanTerrorOfSleepyHollow);
                context.player1.clickPrompt('Play The Headless Horseman');

                // Should prompt to choose a character
                expect(context.player1).toBeAbleToSelectExactly([context.docBoldKnight]);
                context.player1.clickCard(context.docBoldKnight);

                // Doc should be banished
                expect(context.docBoldKnight).toBeInZone('discard');
                expect(context.theHeadlessHorsemanTerrorOfSleepyHollow).toBeInZone('character');
            });
        });

        describe('[LEAVES NO TRACE] ability - banish character with 0 damage', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the headless horseman_terror of sleepy hollow'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['cinderella_ballroom sensation']
                    }
                });
            });

            it('should be able to banish an opposing character with 0 damage', function () {
                const { context } = contextRef;

                expect(context.cinderellaBallroomSensation).toBeInZone('character');
                expect(context.cinderellaBallroomSensation.damage).toBe(0);

                // Play The Headless Horseman
                context.player1.clickCard(context.theHeadlessHorsemanTerrorOfSleepyHollow);
                context.player1.clickPrompt('Play The Headless Horseman');

                // Should prompt to choose a character
                expect(context.player1).toBeAbleToSelectExactly([context.cinderellaBallroomSensation]);
                context.player1.clickCard(context.cinderellaBallroomSensation);

                // Cinderella should be banished
                expect(context.cinderellaBallroomSensation).toBeInZone('discard');
            });
        });

        describe('[LEAVES NO TRACE] ability - cannot target character with more than 2 damage', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the headless horseman_terror of sleepy hollow'],
                        inkwell: 7
                    },
                    player2: {
                        character: [{ card: 'agnarr_king of arendelle', damage: 3 }]
                    }
                });
            });

            it('should not be able to target characters with more than 2 damage', function () {
                const { context } = contextRef;

                expect(context.agnarrKingOfArendelle).toBeInZone('character');
                expect(context.agnarrKingOfArendelle.damage).toBe(3);

                // Play The Headless Horseman
                context.player1.clickCard(context.theHeadlessHorsemanTerrorOfSleepyHollow);
                context.player1.clickPrompt('Play The Headless Horseman');

                // Should not be able to select Agnarr (strength 3 > 2; ability filters strength <= 2)
                expect(context.player1).toBeAbleToSelectNoneOf([context.agnarrKingOfArendelle]);

                // Horseman should still be in play, Agnarr unchanged
                expect(context.theHeadlessHorsemanTerrorOfSleepyHollow).toBeInZone('character');
                expect(context.agnarrKingOfArendelle).toBeInZone('character');
            });
        });

        describe('[LEAVES NO TRACE] ability - with multiple valid targets', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the headless horseman_terror of sleepy hollow'],
                        inkwell: 7
                    },
                    player2: {
                        character: [
                            { card: 'rapunzel_gifted artist', damage: 1 },
                            { card: 'ariel_adventurous collector', damage: 2 },
                            { card: 'elsa_snow queen', damage: 0 }
                        ]
                    }
                });
            });

            it('should allow choosing which character to banish', function () {
                const { context } = contextRef;

                // Play The Headless Horseman
                context.player1.clickCard(context.theHeadlessHorsemanTerrorOfSleepyHollow);
                context.player1.clickPrompt('Play The Headless Horseman');

                // Should be able to select any character with 2 or less damage
                expect(context.player1).toBeAbleToSelectExactly([
                    context.rapunzelGiftedArtist,
                    context.arielAdventurousCollector,
                    context.elsaSnowQueen
                ]);

                // Choose Ariel
                context.player1.clickCard(context.arielAdventurousCollector);

                // Only Ariel should be banished
                expect(context.arielAdventurousCollector).toBeInZone('discard');
                expect(context.rapunzelGiftedArtist).toBeInZone('character');
                expect(context.elsaSnowQueen).toBeInZone('character');
            });
        });

        describe('[LEAVES NO TRACE] ability - with mix of valid and invalid targets', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the headless horseman_terror of sleepy hollow'],
                        inkwell: 7
                    },
                    player2: {
                        character: [
                            { card: 'jafar_wicked sorcerer', damage: 2 },
                            { card: 'agnarr_king of arendelle', damage: 3 },
                            { card: 'agustin madrigal_exceptionally kind', damage: 5 }
                        ]
                    }
                });
            });

            it('should only allow targeting characters with 2 or less damage', function () {
                const { context } = contextRef;

                // Play The Headless Horseman
                context.player1.clickCard(context.theHeadlessHorsemanTerrorOfSleepyHollow);
                context.player1.clickPrompt('Play The Headless Horseman');

                // Should only be able to select Jafar
                expect(context.player1).toBeAbleToSelectExactly([context.jafarWickedSorcerer]);
                expect(context.player1).toBeAbleToSelectNoneOf([
                    context.agnarrKingOfArendelle,
                    context.agustinMadrigalExceptionallyKind
                ]);

                context.player1.clickCard(context.jafarWickedSorcerer);

                expect(context.jafarWickedSorcerer).toBeInZone('discard');
                expect(context.agnarrKingOfArendelle).toBeInZone('character');
                expect(context.agustinMadrigalExceptionallyKind).toBeInZone('character');
            });
        });

        describe('[LEAVES NO TRACE] ability - with no valid targets', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the headless horseman_terror of sleepy hollow'],
                        inkwell: 7
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should not prompt to choose when there are no opposing characters', function () {
                const { context } = contextRef;

                // Play The Headless Horseman
                context.player1.clickCard(context.theHeadlessHorsemanTerrorOfSleepyHollow);
                context.player1.clickPrompt('Play The Headless Horseman');

                // Should not prompt to select anything
                expect(context.theHeadlessHorsemanTerrorOfSleepyHollow).toBeInZone('character');
            });
        });

        describe('[LEAVES NO TRACE] ability - with character having Ward', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the headless horseman_terror of sleepy hollow'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['alice_savvy sailor']
                    }
                });
            });

            it('should not be able to target characters with Ward', function () {
                const { context } = contextRef;

                expect(context.aliceSavvySailor).toBeInZone('character');
                expect(context.aliceSavvySailor.hasSomeKeyword('ward')).toBeTrue();

                // Play The Headless Horseman
                context.player1.clickCard(context.theHeadlessHorsemanTerrorOfSleepyHollow);
                context.player1.clickPrompt('Play The Headless Horseman');

                // Should not be able to select Alice (Ward protection)
                expect(context.player1).toBeAbleToSelectNoneOf([context.aliceSavvySailor]);

                expect(context.theHeadlessHorsemanTerrorOfSleepyHollow).toBeInZone('character');
                expect(context.aliceSavvySailor).toBeInZone('character');
            });
        });

        describe('[GATHERING STRENGTH] ability - grant +1 strength when opposing character is banished during your turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'the headless horseman_terror of sleepy hollow',
                            'belle_accomplished mystic'
                        ]
                    },
                    player2: {
                        character: [{ card: 'fred_mascot by day', exerted: true }]
                    }
                });
            });

            it('should give all your characters +1 strength when an opposing character is banished during your turn', function () {
                const { context } = contextRef;

                // Verify cards are in play
                expect(context.theHeadlessHorsemanTerrorOfSleepyHollow).toBeInZone('character');
                expect(context.belleAccomplishedMystic).toBeInZone('character');
                expect(context.fredMascotByDay).toBeInZone('character');

                const horsemanInitialStrength = context.theHeadlessHorsemanTerrorOfSleepyHollow.getStrength();
                const belleInitialStrength = context.belleAccomplishedMystic.getStrength();

                // Challenge with Belle to banish Fred
                context.player1.clickCard(context.belleAccomplishedMystic);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.fredMascotByDay);

                // Fred should be banished
                expect(context.fredMascotByDay).toBeInZone('discard');

                // All your characters should have +1 strength
                expect(context.theHeadlessHorsemanTerrorOfSleepyHollow.getStrength()).toBe(horsemanInitialStrength + 1);
                expect(context.belleAccomplishedMystic.getStrength()).toBe(belleInitialStrength + 1);
            });
        });

        describe('[GATHERING STRENGTH] ability - should NOT trigger during opponent\'s turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'the headless horseman_terror of sleepy hollow',
                            { card: 'basil_practiced detective', exerted: true }
                        ]
                    },
                    player2: {
                        character: ['beast_wolfsbane']
                    }
                });
            });

            it('should NOT give strength bonus when opposing character is banished during opponent\'s turn', function () {
                const { context } = contextRef;

                const horsemanInitialStrength = context.theHeadlessHorsemanTerrorOfSleepyHollow.getStrength();

                // Pass to opponent's turn
                context.player1.passAction();

                // Opponent challenges your character
                context.player2.clickCard(context.beastWolfsbane);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.basilPracticedDetective);

                // Tinker Bell should be banished
                expect(context.basilPracticedDetective).toBeInZone('discard');

                // Horseman should NOT have gained strength (not your turn)
                expect(context.theHeadlessHorsemanTerrorOfSleepyHollow.getStrength()).toBe(horsemanInitialStrength);
            });
        });

        describe('[GATHERING STRENGTH] ability - strength bonus lasts only this turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'the headless horseman_terror of sleepy hollow',
                            'elsa_snow queen'
                        ]
                    },
                    player2: {
                        character: [{ card: 'basil_practiced detective', exerted: true }]
                    }
                });
            });

            it('should remove strength bonus at end of turn', function () {
                const { context } = contextRef;

                const horsemanInitialStrength = context.theHeadlessHorsemanTerrorOfSleepyHollow.getStrength();
                const elsaInitialStrength = context.elsaSnowQueen.getStrength();

                // Challenge to banish Grumpy
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.basilPracticedDetective);

                expect(context.basilPracticedDetective).toBeInZone('discard');

                // Should have +1 strength
                expect(context.theHeadlessHorsemanTerrorOfSleepyHollow.getStrength()).toBe(horsemanInitialStrength + 1);
                expect(context.elsaSnowQueen.getStrength()).toBe(elsaInitialStrength + 1);

                // Pass to next turn
                context.player1.passAction();
                context.player2.passAction();

                // Start next turn
                context.player1.passAction();
                context.player2.passAction();

                // Strength bonus should be gone
                expect(context.theHeadlessHorsemanTerrorOfSleepyHollow.getStrength()).toBe(horsemanInitialStrength);
                expect(context.elsaSnowQueen.getStrength()).toBe(elsaInitialStrength);
            });
        });

        describe('[GATHERING STRENGTH] ability - multiple characters banished', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'the headless horseman_terror of sleepy hollow',
                            'gantu_captain crankyhead',
                            'pete_games referee'
                        ]
                    },
                    player2: {
                        character: [
                            { card: 'elsa_snow queen', exerted: true },
                            { card: 'happy_lively knight', exerted: true }
                        ]
                    }
                });
            });

            it('should stack strength bonuses when multiple opposing characters are banished', function () {
                const { context } = contextRef;

                const horsemanInitialStrength = context.theHeadlessHorsemanTerrorOfSleepyHollow.getStrength();
                const gantuInitialStrength = context.gantuCaptainCrankyhead.getStrength();
                const peteInitialStrength = context.peteGamesReferee.getStrength();

                // Challenge Aurora with Anna
                context.player1.clickCard(context.gantuCaptainCrankyhead);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('discard');

                // Should have +1 strength
                expect(context.theHeadlessHorsemanTerrorOfSleepyHollow.getStrength()).toBe(horsemanInitialStrength + 1);
                expect(context.gantuCaptainCrankyhead.getStrength()).toBe(gantuInitialStrength + 1);
                expect(context.peteGamesReferee.getStrength()).toBe(peteInitialStrength + 1);

                // Challenge Happy with Pete
                context.player1.clickCard(context.peteGamesReferee);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.happyLivelyKnight);

                expect(context.happyLivelyKnight).toBeInZone('discard');

                // Should have +2 strength total (stacked)
                expect(context.theHeadlessHorsemanTerrorOfSleepyHollow.getStrength()).toBe(horsemanInitialStrength + 2);
                expect(context.gantuCaptainCrankyhead.getStrength()).toBe(gantuInitialStrength + 2);
                expect(context.peteGamesReferee.getStrength()).toBe(peteInitialStrength + 2);
            });
        });

        describe('[LEAVES NO TRACE] and [GATHERING STRENGTH] combined', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the headless horseman_terror of sleepy hollow'],
                        character: ['basil_practiced detective'],
                        inkwell: 7
                    },
                    player2: {
                        character: [{ card: 'sleepy_sluggish knight', damage: 1 }]
                    }
                });
            });

            it('should trigger GATHERING STRENGTH when LEAVES NO TRACE banishes a character', function () {
                const { context } = contextRef;

                const basilInitialStrength = context.basilPracticedDetective.getStrength();

                // Play The Headless Horseman
                context.player1.clickCard(context.theHeadlessHorsemanTerrorOfSleepyHollow);
                context.player1.clickPrompt('Play The Headless Horseman');

                // Banish Sleepy
                context.player1.clickCard(context.sleepySluggishKnight);

                expect(context.sleepySluggishKnight).toBeInZone('discard');

                // All your characters including Horseman should have +1 strength
                expect(context.theHeadlessHorsemanTerrorOfSleepyHollow.getStrength()).toBe(5); // 4 + 1
                expect(context.basilPracticedDetective.getStrength()).toBe(basilInitialStrength + 1);
            });
        });

        describe('[GATHERING STRENGTH] ability - should NOT trigger when your own character is banished', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'the headless horseman_terror of sleepy hollow',
                            'mickey mouse_brave little prince'
                        ]
                    },
                    player2: {
                        character: [{ card: 'prince phillip_vanquisher of foes', exerted: true }]
                    }
                });
            });

            it('should NOT give strength bonus when your own character is banished', function () {
                const { context } = contextRef;

                const horsemanInitialStrength = context.theHeadlessHorsemanTerrorOfSleepyHollow.strength;

                // Challenge with your character which will be banished
                context.player1.clickCard(context.mickeyMouseBraveLittlePrince);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.princePhillipVanquisherOfFoes);

                // Mickey should be banished
                expect(context.mickeyMouseBraveLittlePrince).toBeInZone('discard');

                // Horseman should NOT have gained strength (your own character was banished)
                expect(context.theHeadlessHorsemanTerrorOfSleepyHollow.strength).toBe(horsemanInitialStrength);
            });
        });
    });
});

