describe('Mother Gothel - Vain Sorceress', function() {
    integration(function(contextRef) {
        describe('Mother Gothel\'s ability [NOW YOU\'VE UPSET ME] when one of your characters challenges', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'mother gothel_vain sorceress',
                            'sleepy_sluggish knight',
                            { card: 'pluto_guard dog', damage: 2 }
                        ]
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should trigger when your character challenges and allow moving damage', function () {
                const { context } = contextRef;

                expect(context.plutoGuardDog.damage).toBe(2);
                expect(context.elsaSnowQueen.damage).toBe(0);

                // Challenge with Sleepy (0 strength, won't deal combat damage)
                context.player1.clickCard(context.sleepySluggishKnight);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Ability triggers and prompts to heal a damaged character (Pluto)
                expect(context.player1).toBeAbleToSelectExactly([context.plutoGuardDog]);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.plutoGuardDog, 1]
                ]));

                // Should then prompt to select opposing character to move damage to
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Verify damage was moved (no combat damage since Sleepy has 0 strength)
                expect(context.plutoGuardDog.damage).toBe(1);  // 2 - 1
                expect(context.elsaSnowQueen.damage).toBe(1);  // 0 + 1 (from ability only)
            });
        });

        describe('Mother Gothel\'s ability [NOW YOU\'VE UPSET ME] with multiple damaged characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'mother gothel_vain sorceress',
                            'sleepy_sluggish knight',
                            { card: 'pluto_guard dog', damage: 2 },
                            { card: 'stitch_rock star', damage: 3 }
                        ]
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should allow choosing which damaged character to heal from', function () {
                const { context } = contextRef;

                expect(context.plutoGuardDog.damage).toBe(2);
                expect(context.stitchRockStar.damage).toBe(3);
                expect(context.elsaSnowQueen.damage).toBe(0);

                // Challenge with Sleepy (0 strength)
                context.player1.clickCard(context.sleepySluggishKnight);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Ability triggers and prompts to heal
                // Should be able to select either damaged character
                expect(context.player1).toBeAbleToSelectExactly([
                    context.plutoGuardDog,
                    context.stitchRockStar
                ]);

                // Choose to heal Stitch
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.stitchRockStar, 1]
                ]));

                // Should prompt to select opposing character
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Verify damage was moved from Stitch (no combat damage)
                expect(context.stitchRockStar.damage).toBe(2);  // 3 - 1
                expect(context.plutoGuardDog.damage).toBe(2);  // unchanged
                expect(context.elsaSnowQueen.damage).toBe(1);  // 0 + 1 (ability only)
            });
        });

        describe('Mother Gothel\'s ability [NOW YOU\'VE UPSET ME] with multiple opposing characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'mother gothel_vain sorceress',
                            'sleepy_sluggish knight',
                            { card: 'pluto_guard dog', damage: 1 }
                        ]
                    },
                    player2: {
                        character: [
                            { card: 'elsa_snow queen', exerted: true },
                            'ariel_adventurous collector'
                        ]
                    }
                });
            });

            it('should allow choosing which opposing character to move damage to', function () {
                const { context } = contextRef;

                // Challenge with Sleepy
                context.player1.clickCard(context.sleepySluggishKnight);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Ability triggers and prompts to heal
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.plutoGuardDog, 1]
                ]));

                // Should be able to choose which opposing character to damage
                expect(context.player1).toBeAbleToSelectExactly([
                    context.elsaSnowQueen,
                    context.arielAdventurousCollector
                ]);
                context.player1.clickCard(context.arielAdventurousCollector);

                // Verify damage was moved to Ariel (no combat damage from Sleepy)
                expect(context.plutoGuardDog.damage).toBe(0);  // 1 - 1
                expect(context.arielAdventurousCollector.damage).toBe(1);  // 0 + 1
                expect(context.elsaSnowQueen.damage).toBe(0);  // no damage
            });
        });

        describe('Mother Gothel\'s ability [NOW YOU\'VE UPSET ME] when there are no damaged characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'mother gothel_vain sorceress',
                            'sleepy_sluggish knight'
                        ]
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should not prompt for healing when no characters are damaged', function () {
                const { context } = contextRef;

                expect(context.sleepySluggishKnight.damage).toBe(0);

                // Challenge with Sleepy
                context.player1.clickCard(context.sleepySluggishKnight);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Ability should not prompt since there are no damaged characters
                // Combat should resolve normally (Sleepy takes damage from Elsa, but Elsa takes none since Sleepy has 0 strength)
                expect(context.sleepySluggishKnight.damage).toBe(2);  // Sleepy takes 2 damage from Elsa's 2 strength
                expect(context.elsaSnowQueen.damage).toBe(0);  // Elsa takes no damage since Sleepy has 0 strength
            });
        });

        describe('Mother Gothel\'s ability [NOW YOU\'VE UPSET ME] when there are no opposing characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'mother gothel_vain sorceress',
                            { card: 'stitch_rock star', damage: 2 }
                        ]
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should not trigger the ability when there are no opposing characters', function () {
                const { context } = contextRef;

                expect(context.stitchRockStar.damage).toBe(2);

                // Try to quest since there's no one to challenge
                context.player1.clickCard(context.stitchRockStar);
                expect(context.player1).toHaveEnabledPromptButtons(['Quest', 'Cancel']);
                context.player1.clickPrompt('Quest');

                // Ability should not trigger since it only triggers on challenges
                expect(context.stitchRockStar.damage).toBe(2);  // unchanged
            });
        });

        describe('Mother Gothel\'s ability [NOW YOU\'VE UPSET ME] when all opposing characters have Ward', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'mother gothel_vain sorceress',
                            'sleepy_sluggish knight',
                            { card: 'pluto_guard dog', damage: 2 }
                        ]
                    },
                    player2: {
                        character: [{ card: 'alice_savvy sailor', exerted: true }]
                    }
                });
            });

            it('should not trigger the ability when all opposing characters have Ward', function () {
                const { context } = contextRef;

                expect(context.plutoGuardDog.damage).toBe(2);
                expect(context.aliceSavvySailor.damage).toBe(0);
                expect(context.aliceSavvySailor.hasSomeKeyword('ward')).toBeTrue();

                // Challenge with Sleepy
                context.player1.clickCard(context.sleepySluggishKnight);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.aliceSavvySailor);

                // Ability should check for valid targets, find none (Ward), and not prompt
                expect(context.player1).not.toBeAbleToSelect([context.plutoGuardDog]);

                // Damage should remain unchanged (Ward protects from ability, no combat damage from Sleepy)
                expect(context.plutoGuardDog.damage).toBe(2);  // unchanged
                expect(context.aliceSavvySailor.damage).toBe(0);  // no damage
            });
        });

        describe('Mother Gothel\'s ability [NOW YOU\'VE UPSET ME] when Mother Gothel herself challenges', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'mother gothel_vain sorceress',
                            { card: 'pluto_guard dog', damage: 2 }
                        ]
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should trigger the ability when Mother Gothel herself challenges', function () {
                const { context } = contextRef;

                expect(context.plutoGuardDog.damage).toBe(2);
                expect(context.elsaSnowQueen.damage).toBe(0);

                // Challenge with Mother Gothel (strength 1)
                context.player1.clickCard(context.motherGothelVainSorceress);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Ability triggers
                expect(context.player1).toBeAbleToSelectExactly([context.plutoGuardDog]);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.plutoGuardDog, 1]
                ]));

                // Should prompt to select opposing character
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Verify damage was moved (accounting for combat damage)
                expect(context.plutoGuardDog.damage).toBe(1);  // 2 - 1
                expect(context.elsaSnowQueen.damage).toBe(2);  // 0 + 1 (ability) + 1 (Mother Gothel's attack)
            });
        });

        describe('Mother Gothel\'s ability [NOW YOU\'VE UPSET ME] when opponent\'s character challenges', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'mother gothel_vain sorceress',
                            { card: 'basil_practiced detective', exerted: true },
                            { card: 'pluto_guard dog', damage: 2 }
                        ]
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should not trigger when opponent\'s character challenges', function () {
                const { context } = contextRef;

                expect(context.plutoGuardDog.damage).toBe(2);

                // Pass to let opponent act
                context.player1.passAction();

                // Opponent challenges with Elsa
                context.player2.clickCard(context.elsaSnowQueen);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.basilPracticedDetective);

                // Mother Gothel's ability should not trigger for opponent's challenges
                expect(context.player2).not.toBeAbleToSelect([context.plutoGuardDog]);

                // Damage should remain unchanged from ability (though combat damage may apply)
                expect(context.plutoGuardDog.damage).toBe(2);  // unchanged from ability
            });
        });

        describe('Mother Gothel\'s ability [NOW YOU\'VE UPSET ME] when declining to move damage', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'mother gothel_vain sorceress',
                            'sleepy_sluggish knight',
                            { card: 'pluto_guard dog', damage: 2 }
                        ]
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should allow declining to move damage by choosing 0', function () {
                const { context } = contextRef;

                expect(context.plutoGuardDog.damage).toBe(2);
                expect(context.elsaSnowQueen.damage).toBe(0);

                // Challenge with Sleepy
                context.player1.clickCard(context.sleepySluggishKnight);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Ability triggers, decline by choosing 0 healing
                context.player1.setDistributeHealingPromptState(new Map());

                // Should not prompt for target since we chose 0 healing
                // Verify no damage was moved from ability
                expect(context.plutoGuardDog.damage).toBe(2);  // unchanged
                expect(context.elsaSnowQueen.damage).toBe(0);  // no damage
            });
        });
    });
});

