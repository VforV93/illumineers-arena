describe('Rajah Devoted Protector', function() {
    integration(function(contextRef) {
        describe('Rajah Devoted Protector\'s Bodyguard keyword', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'rajah_devoted protector', exerted: true },
                            { card: 'ariel_adventurous collector', exerted: true }
                        ]
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should have the Bodyguard keyword', function () {
                const { context } = contextRef;

                expect(context.rajahDevotedProtector).toBeInZone('character');
                expect(context.rajahDevotedProtector.hasSomeKeyword('bodyguard')).toBeTrue();
            });

            it('should force opponent to challenge Rajah when trying to challenge another character', function () {
                const { context } = contextRef;

                // Pass player1's turn
                context.player1.passAction();

                // Player2 uses Basil to challenge
                context.player2.clickCard(context.basilPracticedDetective);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Challenge');

                // Should only be able to select Rajah (Bodyguard), not Ariel
                expect(context.player2).toBeAbleToSelectExactly([context.rajahDevotedProtector]);
                expect(context.player2).not.toBeAbleToSelect(context.arielAdventurousCollector);
            });
        });

        describe('when Rajah Devoted Protector is played from hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['rajah_devoted protector'],
                        inkwell: 3
                    }
                });
            });

            it('should be playable from hand and can choose to enter ready or exerted', function () {
                const { context } = contextRef;

                // Play Rajah
                context.player1.clickCard(context.rajahDevotedProtector);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Rajah',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Rajah');

                // Bodyguard allows choosing to enter exerted
                // Choose to enter ready (not exerted)
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Ready',
                    'Play Exerted'
                ]);
                context.player1.clickPrompt('Play Ready');

                // Rajah should enter play
                expect(context.rajahDevotedProtector).toBeInZone('character');
                expect(context.rajahDevotedProtector.exerted).toBe(false);
            });

            it('should be able to enter play exerted due to Bodyguard', function () {
                const { context } = contextRef;

                // Play Rajah
                context.player1.clickCard(context.rajahDevotedProtector);
                context.player1.clickPrompt('Play Rajah');

                // Choose to enter exerted (Bodyguard ability)
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Ready',
                    'Play Exerted'
                ]);
                context.player1.clickPrompt('Play Exerted');

                // Rajah should enter play exerted
                expect(context.rajahDevotedProtector).toBeInZone('character');
                expect(context.rajahDevotedProtector.exerted).toBe(true);
            });
        });

        describe('when Rajah Devoted Protector quests', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['rajah_devoted protector']
                    }
                });
            });

            it('should be able to quest and gain lore', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                // Quest with Rajah
                context.player1.clickCard(context.rajahDevotedProtector);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                // Verify Rajah is exerted and lore was gained (1 lore)
                expect(context.rajahDevotedProtector.exerted).toBe(true);
                expect(context.player1.lore).toBe(initialLore + 1);
            });
        });

        describe('when Rajah Devoted Protector is in combat', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['rajah_devoted protector']
                    },
                    player2: {
                        character: [{ card: 'stitch_rock star', exerted: true }]
                    }
                });
            });

            it('should be able to challenge and deal damage with its strength', function () {
                const { context } = contextRef;

                // Rajah challenges Stitch (3 strength vs 5 willpower)
                context.player1.clickCard(context.rajahDevotedProtector);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.stitchRockStar]);
                context.player1.clickCard(context.stitchRockStar);

                // Rajah should survive (4 willpower vs 3 strength from Stitch)
                expect(context.rajahDevotedProtector).toBeInZone('character');
                expect(context.rajahDevotedProtector.damage).toBe(3);
                // Stitch should survive (5 willpower vs 3 strength from Rajah)
                expect(context.stitchRockStar).toBeInZone('character');
                expect(context.stitchRockStar.damage).toBe(3);
            });
        });

        describe('when Rajah Devoted Protector is challenged', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'rajah_devoted protector', exerted: true }]
                    },
                    player2: {
                        character: ['mulan_imperial soldier']
                    }
                });
            });

            it('should be defeated by characters with strength equal to or greater than willpower', function () {
                const { context } = contextRef;

                // Pass player1's turn
                context.player1.passAction();

                // Player2 uses Mulan Imperial Soldier to challenge Rajah (5 strength vs 4 willpower)
                context.player2.clickCard(context.mulanImperialSoldier);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Challenge');
                expect(context.player2).toBeAbleToSelectExactly([context.rajahDevotedProtector]);
                context.player2.clickCard(context.rajahDevotedProtector);

                // Rajah should be defeated (4 willpower vs 5 strength from Mulan)
                expect(context.rajahDevotedProtector).toBeInZone('discard');
                // Mulan should survive (3 willpower vs 3 strength from Rajah)
                expect(context.mulanImperialSoldier).toBeInZone('character');
                expect(context.mulanImperialSoldier.damage).toBe(3);
            });
        });

        describe('when Rajah is exerted, Bodyguard still works', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'rajah_devoted protector', exerted: true },
                            { card: 'basil_practiced detective', exerted: true }
                        ]
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should still force opponent to challenge Rajah even when exerted', function () {
                const { context } = contextRef;

                // Pass player1's turn
                context.player1.passAction();

                // Player2 uses Ariel to challenge
                context.player2.clickCard(context.arielAdventurousCollector);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Challenge');

                // Should only be able to select Rajah (Bodyguard), not Basil
                // Bodyguard works even when the character is exerted
                expect(context.player2).toBeAbleToSelectExactly([context.rajahDevotedProtector]);
                expect(context.player2).not.toBeAbleToSelect(context.basilPracticedDetective);
            });
        });

        describe('when multiple Bodyguards are present', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'rajah_devoted protector', exerted: true },
                            { card: 'pluto_guard dog', exerted: true },
                            { card: 'basil_practiced detective', exerted: true }
                        ]
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should allow opponent to choose which Bodyguard to challenge', function () {
                const { context } = contextRef;

                // Pass player1's turn
                context.player1.passAction();

                // Player2 uses Ariel to challenge
                context.player2.clickCard(context.arielAdventurousCollector);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Challenge');

                // Should be able to select either Bodyguard, but not Basil
                expect(context.player2).toBeAbleToSelectExactly([
                    context.rajahDevotedProtector,
                    context.plutoGuardDog
                ]);
                expect(context.player2).not.toBeAbleToSelect(context.basilPracticedDetective);
            });
        });
    });
});

