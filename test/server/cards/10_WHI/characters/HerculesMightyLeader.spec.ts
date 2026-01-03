describe('Hercules Mighty Leader', function() {
    integration(function(contextRef) {
        describe('Hercules\'s [EVER VIGILANT] ability - Can\'t be dealt damage by card abilities', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['fire the cannons!'],
                        inkwell: 2
                    },
                    player2: {
                        character: ['hercules_mighty leader']
                    }
                });
            });

            it('should prevent damage from card abilities', function () {
                const { context } = contextRef;

                expect(context.herculesMightyLeader.damage).toBe(0);

                // Player 1 plays Fire the Cannons! targeting Hercules
                context.player1.clickCard(context.fireTheCannons);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Fire the Cannons!');

                // Target Hercules
                expect(context.player1).toBeAbleToSelectExactly([context.herculesMightyLeader]);
                context.player1.clickCard(context.herculesMightyLeader);

                // Hercules should have no damage (prevented by ability)
                expect(context.herculesMightyLeader.damage).toBe(0);
            });
        });

        describe('Hercules\'s [EVER VIGILANT] ability - Can\'t be dealt damage when challenging', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['hercules_mighty leader']
                    },
                    player2: {
                        character: [{ card: 'stitch_rock star', exerted: true }]
                    }
                });
            });

            it('should prevent damage when Hercules challenges', function () {
                const { context } = contextRef;

                // Hercules challenges Stitch (5 strength vs 5 willpower)
                context.player1.clickCard(context.herculesMightyLeader);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest'
                ]);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.stitchRockStar]);
                context.player1.clickCard(context.stitchRockStar);

                // Hercules should have no damage (prevented by ability)
                expect(context.herculesMightyLeader.damage).toBe(0);
                // Stitch should be banished (5 willpower vs 5 strength)
                expect(context.stitchRockStar).toBeInZone('discard');
            });
        });

        describe('Hercules\'s [EVER VIGILANT] ability - Should take damage when being challenged', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'doc_bold knight', exerted: false }]
                    },
                    player2: {
                        character: [{ card: 'hercules_mighty leader', exerted: true }]
                    }
                });
            });

            it('should take damage when being challenged', function () {
                const { context } = contextRef;

                // Doc challenges Hercules (1 strength vs 3 willpower)
                context.player1.clickCard(context.docBoldKnight);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest'
                ]);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.herculesMightyLeader]);
                context.player1.clickCard(context.herculesMightyLeader);

                // Hercules should take damage (being challenged, not challenging)
                expect(context.herculesMightyLeader.damage).toBe(1);
                // Doc should be banished (3 willpower vs 5 strength)
                expect(context.docBoldKnight).toBeInZone('discard');
            });
        });

        describe('Hercules\'s [EVER VALIANT] ability - Protects other Hero characters from ability damage when exerted', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['fire the cannons!'],
                        inkwell: 2
                    },
                    player2: {
                        character: [
                            { card: 'hercules_mighty leader', exerted: true },
                            'elsa_snow queen'
                        ]
                    }
                });
            });

            it('should prevent damage to other Hero characters from abilities when Hercules is exerted', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(0);

                // Player 1 plays Fire the Cannons! targeting Elsa
                context.player1.clickCard(context.fireTheCannons);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Fire the Cannons!');

                // Target Elsa
                expect(context.player1).toBeAbleToSelectExactly([context.herculesMightyLeader, context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should have no damage (protected by Hercules)
                expect(context.elsaSnowQueen.damage).toBe(0);
            });
        });

        describe('Hercules\'s [EVER VALIANT] ability - Does not protect when Hercules is readied', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['fire the cannons!'],
                        inkwell: 2
                    },
                    player2: {
                        character: [
                            { card: 'hercules_mighty leader', exerted: false },
                            'elsa_snow queen'
                        ]
                    }
                });
            });

            it('should not prevent damage to other Hero characters when Hercules is readied', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(0);

                // Player 1 plays Fire the Cannons! targeting Elsa
                context.player1.clickCard(context.fireTheCannons);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Fire the Cannons!');

                // Target Elsa
                expect(context.player1).toBeAbleToSelectExactly([context.herculesMightyLeader, context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should take full damage (Hercules is not exerted)
                expect(context.elsaSnowQueen.damage).toBe(2);
            });
        });

        describe('Hercules\'s [EVER VALIANT] ability - Tests with other Hero characters when they challenge', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'doc_bold knight', exerted: true }]
                    },
                    player2: {
                        character: [
                            { card: 'hercules_mighty leader', exerted: true },
                            { card: 'elsa_snow queen', exerted: false }
                        ]
                    }
                });
            });

            it('should allow other Hero characters to challenge and deal damage', function () {
                const { context } = contextRef;

                // Pass to player 2's turn
                context.player1.passAction();

                // Elsa challenges Doc (2 strength vs 3 willpower)
                context.player2.clickCard(context.elsaSnowQueen);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest'
                ]);
                context.player2.clickPrompt('Challenge');
                expect(context.player2).toBeAbleToSelectExactly([context.docBoldKnight]);
                context.player2.clickCard(context.docBoldKnight);

                // Elsa survives the challenge
                expect(context.elsaSnowQueen).toBeInZone('character');
                // Doc should take damage but survive (3 willpower vs 2 strength)
                expect(context.docBoldKnight).toBeInZone('character');
                expect(context.docBoldKnight.damage).toBe(2);
            });
        });

        describe('Hercules\'s [EVER VALIANT] ability - Other Hero characters should take damage when being challenged', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'maleficent_monstrous dragon', exerted: false }]
                    },
                    player2: {
                        character: [
                            { card: 'hercules_mighty leader', exerted: true },
                            { card: 'basil_practiced detective', exerted: true }
                        ]
                    }
                });
            });

            it('should allow damage to other Hero characters when they are being challenged', function () {
                const { context } = contextRef;

                // Maleficent challenges Basil (7 strength vs 1 willpower)
                context.player1.clickCard(context.maleficentMonstrousDragon);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest'
                ]);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.herculesMightyLeader, context.basilPracticedDetective]);
                context.player1.clickCard(context.basilPracticedDetective);

                // Basil should be banished (1 willpower vs 7 strength)
                expect(context.basilPracticedDetective).toBeInZone('discard');
                // Maleficent should survive (5 willpower vs 2 strength)
                expect(context.maleficentMonstrousDragon).toBeInZone('character');
                expect(context.maleficentMonstrousDragon.damage).toBe(2);
            });
        });

        describe('Hercules\'s [EVER VALIANT] ability - Does not protect non-Hero characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['fire the cannons!'],
                        inkwell: 2
                    },
                    player2: {
                        character: [
                            { card: 'hercules_mighty leader', exerted: true },
                            'tigger_wonderful thing'
                        ]
                    }
                });
            });

            it('should not prevent damage to non-Hero characters from abilities', function () {
                const { context } = contextRef;

                expect(context.tiggerWonderfulThing.damage).toBe(0);

                // Player 1 plays Fire the Cannons! targeting Tigger
                context.player1.clickCard(context.fireTheCannons);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Fire the Cannons!');

                // Target Tigger
                expect(context.player1).toBeAbleToSelectExactly([context.herculesMightyLeader, context.tiggerWonderfulThing]);
                context.player1.clickCard(context.tiggerWonderfulThing);

                // Tigger should take full damage (not a Hero)
                expect(context.tiggerWonderfulThing.damage).toBe(2);
            });
        });

        describe('Hercules\'s [EVER VALIANT] ability - Does not protect opponent\'s Hero characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['wendy darling_talented sailor'],
                        hand: ['fire the cannons!'],
                        inkwell: 2
                    },
                    player2: {
                        character: [{ card: 'hercules_mighty leader', exerted: true }]
                    }
                });
            });

            it('should not prevent damage to opponent\'s Hero characters', function () {
                const { context } = contextRef;

                expect(context.wendyDarlingTalentedSailor.damage).toBe(0);

                // Player 1 plays Fire the Cannons! targeting their own Wendy
                context.player1.clickCard(context.fireTheCannons);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Fire the Cannons!');

                // Target Wendy
                expect(context.player1).toBeAbleToSelectExactly([context.herculesMightyLeader, context.wendyDarlingTalentedSailor]);
                context.player1.clickCard(context.wendyDarlingTalentedSailor);

                // Wendy should take full damage (opponent's Hero doesn't protect player1's Heroes)
                expect(context.wendyDarlingTalentedSailor.damage).toBe(2);
            });
        });
    });
});

