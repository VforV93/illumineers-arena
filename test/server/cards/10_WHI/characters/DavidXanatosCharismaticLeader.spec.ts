describe('David Xanatos - Charismatic Leader', function() {
    integration(function(contextRef) {
        describe('[LEARN FROM EVERYTHING] ability - draw when your character is banished during your turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'david xanatos_charismatic leader',
                            'stitch_rock star'
                        ],
                        deck: ['elsa_snow queen', 'ariel_adventurous collector', 'doc_bold knight']
                    },
                    player2: {
                        character: [{ card: 'maleficent_monstrous dragon', exerted: true }]
                    }
                });
            });

            it('should draw a card when your character is banished during your turn', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Challenge with Stitch, which should get banished by Maleficent
                context.player1.clickCard(context.stitchRockStar);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.maleficentMonstrousDragon);

                // Stitch should be banished
                expect(context.stitchRockStar).toBeInZone('discard');

                // Should have drawn a card
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });
        });

        describe('[LEARN FROM EVERYTHING] ability - should NOT trigger on opponent\'s turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'david xanatos_charismatic leader',
                            { card: 'stitch_rock star', exerted: true }
                        ],
                        deck: ['elsa_snow queen', 'ariel_adventurous collector']
                    },
                    player2: {
                        character: ['maleficent_monstrous dragon']
                    }
                });
            });

            it('should NOT draw a card when your character is banished during opponent\'s turn', function () {
                const { context } = contextRef;

                // Pass to opponent's turn
                context.player1.passAction();

                const initialHandSize = context.player1.hand.length;

                // Opponent challenges your character
                context.player2.clickCard(context.maleficentMonstrousDragon);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.stitchRockStar);

                // Stitch should be banished
                expect(context.stitchRockStar).toBeInZone('discard');

                // Should NOT have drawn a card (not your turn)
                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });

        describe('[LEARN FROM EVERYTHING] ability - should NOT trigger when opponent\'s character is banished', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'david xanatos_charismatic leader',
                            'elsa_snow queen'
                        ],
                        deck: ['ariel_adventurous collector', 'doc_bold knight']
                    },
                    player2: {
                        character: [{ card: 'fred_mascot by day', exerted: true }]
                    }
                });
            });

            it('should NOT draw a card when opponent\'s character is banished', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Challenge opponent's Fred with your Elsa
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.fredMascotByDay);

                // Fred should be banished
                expect(context.fredMascotByDay).toBeInZone('discard');
                // Elsa should survive
                expect(context.elsaSnowQueen).toBeInZone('character');

                // Should NOT have drawn a card (opponent's character)
                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });

        describe('[WHAT ARE YOU WAITING FOR?] ability - grant Rush when questing', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'david xanatos_charismatic leader',
                            'elsa_snow queen'
                        ],
                        deck: ['ariel_adventurous collector']
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should allow choosing a character to gain Rush when David Xanatos quests', function () {
                const { context } = contextRef;

                // David Xanatos should be ready
                expect(context.davidXanatosCharismaticLeader.exerted).toBe(false);
                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(false);

                // Quest with David Xanatos
                context.player1.clickCard(context.davidXanatosCharismaticLeader);
                context.player1.clickPrompt('Quest');

                // Should be prompted to choose a character
                expect(context.player1).toBeAbleToSelectExactly([
                    context.davidXanatosCharismaticLeader,
                    context.elsaSnowQueen,
                    context.docBoldKnight
                ]);

                // Choose Elsa
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should now have Rush
                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(true);
                expect(context.davidXanatosCharismaticLeader.exerted).toBe(true);
            });

            it('should allow giving Rush to David Xanatos himself', function () {
                const { context } = contextRef;

                expect(context.davidXanatosCharismaticLeader.hasSomeKeyword('rush')).toBe(false);

                // Quest with David Xanatos
                context.player1.clickCard(context.davidXanatosCharismaticLeader);
                context.player1.clickPrompt('Quest');

                // Choose David Xanatos himself
                context.player1.clickCard(context.davidXanatosCharismaticLeader);

                // David Xanatos should now have Rush
                expect(context.davidXanatosCharismaticLeader.hasSomeKeyword('rush')).toBe(true);
            });
        });

        describe('[WHAT ARE YOU WAITING FOR?] ability - Rush should last only this turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'david xanatos_charismatic leader',
                            'elsa_snow queen'
                        ],
                        deck: ['ariel_adventurous collector']
                    }
                });
            });

            it('should remove Rush at the end of the turn', function () {
                const { context } = contextRef;

                // Quest with David Xanatos and give Rush to Elsa
                context.player1.clickCard(context.davidXanatosCharismaticLeader);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should have Rush
                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(true);

                // Pass to next turn
                context.player1.passAction();
                context.player2.passAction();

                // Start next turn
                context.player1.passAction();
                context.player2.passAction();

                // Rush should be gone
                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(false);
            });
        });

        describe('[LEARN FROM EVERYTHING] ability - multiple characters banished', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'david xanatos_charismatic leader',
                            'mickey mouse_brave little prince',
                            'sleepy_sluggish knight'
                        ],
                        deck: ['elsa_snow queen', 'ariel_adventurous collector', 'stitch_rock star', 'basil_practiced detective']
                    },
                    player2: {
                        character: [
                            { card: 'maleficent_monstrous dragon', exerted: true },
                            { card: 'beast_wolfsbane', exerted: true }
                        ]
                    }
                });
            });

            it('should draw a card for each character banished', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Challenge with Mickey Mouse, which should get banished
                context.player1.clickCard(context.mickeyMouseBraveLittlePrince);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.maleficentMonstrousDragon);

                expect(context.mickeyMouseBraveLittlePrince).toBeInZone('discard');
                expect(context.player1.hand.length).toBe(initialHandSize + 1);

                // Challenge with Sleepy, which should get banished
                context.player1.clickCard(context.sleepySluggishKnight);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.beastWolfsbane);

                expect(context.sleepySluggishKnight).toBeInZone('discard');
                expect(context.player1.hand.length).toBe(initialHandSize + 2);
            });
        });

        describe('[WHAT ARE YOU WAITING FOR?] ability - Rush enables immediate challenge', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'david xanatos_charismatic leader',
                            'elsa_snow queen'
                        ],
                        deck: ['ariel_adventurous collector']
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', exerted: true }]
                    }
                });
            });

            it('should allow a character with Rush to challenge immediately', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(false);

                // Quest with David Xanatos and give Rush to Elsa
                context.player1.clickCard(context.davidXanatosCharismaticLeader);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should now have Rush
                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(true);

                // Elsa should be able to challenge immediately even though she was just played this turn
                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.docBoldKnight]);
            });
        });
    });
});

