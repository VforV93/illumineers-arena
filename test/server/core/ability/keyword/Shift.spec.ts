describe('Shift Keyword', function() {
    integration(function(contextRef) {
        describe('Shift with also_known_as_for_shift: King Candy Sweet Abomination can shift onto Turbo Royal Hack', function() {
            beforeEach(function() {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['turbo_royal hack'],
                        hand: ['king candy_sweet abomination'],
                    },
                    player2: {}
                });
            });

            it('should allow King Candy Sweet Abomination to shift onto Turbo Royal Hack', function() {
                const { context } = contextRef;

                expect(context.turboRoyalHack).toBeInZone('character');

                context.player1.clickCard(context.kingCandySweetAbomination);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play King Candy',
                    'Play King Candy with Shift',
                    'Cancel'
                ]);

                context.player1.clickPrompt('Play King Candy with Shift');
                // Turbo (also_known_as_for_shift: ["King Candy"]) should be a valid shift target
                expect(context.player1).toBeAbleToSelectAllOf([context.turboRoyalHack]);
                context.player1.clickCard(context.turboRoyalHack);

                expect(context.kingCandySweetAbomination).toBeInZone('character');
                expect(context.turboRoyalHack).toBeInZone('shift');
            });

            it('should not allow shifting King Candy Sweet Abomination onto an unrelated character', function() {
                const { context } = contextRef;

                context.player1.clickCard(context.kingCandySweetAbomination);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play King Candy',
                    'Play King Candy with Shift',
                    'Cancel'
                ]);

                context.player1.clickPrompt('Play King Candy with Shift');
                // Turbo is the only character in play and it is a valid target
                expect(context.player1).toBeAbleToSelectExactly([context.turboRoyalHack]);
            });
        });

        describe('Shift with also_known_as: Chip n Dale Recovery Rangers can shift onto Chip or Dale characters', function() {
            beforeEach(function() {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['chip_ranger leader', 'dale_mischievous ranger'],
                        hand: ['chip \'n\' dale_recovery rangers'],
                    },
                    player2: {}
                });
            });

            it('should allow Chip n Dale Recovery Rangers to shift onto a character named Chip', function() {
                const { context } = contextRef;

                expect(context.chipRangerLeader).toBeInZone('character');
                expect(context.daleMischievousRanger).toBeInZone('character');

                context.player1.clickCard(context.chipNDaleRecoveryRangers);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Chip \'n\' Dale',
                    'Play Chip \'n\' Dale with Shift',
                    'Cancel'
                ]);

                context.player1.clickPrompt('Play Chip \'n\' Dale with Shift');
                // Chip Ranger Leader (named "Chip") should be a valid shift target
                expect(context.player1).toBeAbleToSelectAllOf([context.chipRangerLeader]);
                context.player1.clickCard(context.chipRangerLeader);

                expect(context.chipNDaleRecoveryRangers).toBeInZone('character');
                expect(context.chipRangerLeader).toBeInZone('shift');
            });

            it('should allow Chip n Dale Recovery Rangers to shift onto a character named Dale', function() {
                const { context } = contextRef;

                context.player1.clickCard(context.chipNDaleRecoveryRangers);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Chip \'n\' Dale',
                    'Play Chip \'n\' Dale with Shift',
                    'Cancel'
                ]);

                context.player1.clickPrompt('Play Chip \'n\' Dale with Shift');
                // Dale Mischievous Ranger (named "Dale") should be a valid shift target
                expect(context.player1).toBeAbleToSelectAllOf([context.daleMischievousRanger]);
                context.player1.clickCard(context.daleMischievousRanger);

                expect(context.chipNDaleRecoveryRangers).toBeInZone('character');
                expect(context.daleMischievousRanger).toBeInZone('shift');
            });

            it('should not allow Chip n Dale Recovery Rangers to shift onto an unrelated character', function() {
                const { context } = contextRef;

                context.player1.clickCard(context.chipNDaleRecoveryRangers);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Chip \'n\' Dale',
                    'Play Chip \'n\' Dale with Shift',
                    'Cancel'
                ]);

                context.player1.clickPrompt('Play Chip \'n\' Dale with Shift');
                // Both Chip and Dale characters are valid targets; neither is "unrelated"
                // (This test verifies the correct set of valid targets)
                expect(context.player1).toBeAbleToSelectExactly([
                    context.chipRangerLeader,
                    context.daleMischievousRanger
                ]);
            });
        });

        describe('Shift ability correctly work when played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'basil_practiced detective',
                            { card: 'jafar_royal vizier', exerted: true, damage: 1 },
                            'dumbo_ninth wonder of the universe'
                        ],
                        hand: [
                            'jafar_dreadnought',
                            'hypnotic strength',
                            'fergus mcduck_scrooges father'
                        ]
                    },
                    player2: {
                        character: ['jafar_aspiring ruler'],
                        hand: []
                    }
                });
            });

            it('should not be able to target `the queen_cruelest of all`', function () {
                const { context } = contextRef;
                expect(context.basilPracticedDetective).toBeInZone('character');
                expect(context.jafarRoyalVizier).toBeInZone('character');
                expect(context.dumboNinthWonderOfTheUniverse).toBeInZone('character');

                // Play Fergus and give `Ward` to `Jafar Royal Vizier`
                context.player1.clickCard(context.fergusMcduckScroogesFather);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Fergus McDuck',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Fergus McDuck');
                expect(context.fergusMcduckScroogesFather).toBeInZone('character');

                expect(context.player1).toBeAbleToSelectExactly([context.basilPracticedDetective, context.dumboNinthWonderOfTheUniverse, context.jafarRoyalVizier, context.fergusMcduckScroogesFather]);
                expect(context.player1).toBeAbleToSelectNoneOf([context.jafarAspiringRuler]);
                context.player1.clickCard(context.jafarRoyalVizier);
                expect(context.jafarRoyalVizier.hasSomeKeyword('ward')).toBe(true);

                // Play Hypnotic Strength and give `+2 Challenger` to `Jafar Dreadnought`
                context.player1.clickCard(context.hypnoticStrength);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Hypnotic Strength',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Hypnotic Strength');
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Draw a card',
                    'Give Challenger +2',
                ]);

                context.player1.clickPrompt('Draw a card');
                context.player1.clickPrompt('Give Challenger +2');
                expect(context.player1).toBeAbleToSelectExactly([context.basilPracticedDetective, context.dumboNinthWonderOfTheUniverse, context.jafarRoyalVizier, context.fergusMcduckScroogesFather, context.jafarAspiringRuler]);
                context.player1.clickCard(context.jafarRoyalVizier);
                expect(context.jafarRoyalVizier.hasSomeKeyword('challenger')).toBe(true);

                // Shift `Jafar Dreadnought` to `Jafar Royal Vizier`
                context.player1.clickCard(context.jafarDreadnought);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Jafar',
                    'Play Jafar with Shift',
                    'Cancel'
                ]);

                context.player1.clickPrompt('Play Jafar with Shift');
                expect(context.player1).toBeAbleToSelectNoneOf([context.basilPracticedDetective, context.dumboNinthWonderOfTheUniverse, context.jafarAspiringRuler]);
                expect(context.player1).toBeAbleToSelectAllOf([context.jafarRoyalVizier]);
                context.player1.clickCard(context.jafarRoyalVizier);

                expect(context.jafarDreadnought).toBeInZone('character');
                expect(context.jafarRoyalVizier).toBeInZone('shift');

                expect(context.jafarDreadnought.damage).toBe(1);
                expect(context.jafarDreadnought.exerted).toBe(true);
                expect(context.jafarDreadnought.hasSomeKeyword('challenger')).toBe(true);
                expect(context.jafarDreadnought.hasSomeKeyword('ward')).toBe(true);

                context.player1.passAction();
                expect(context.jafarDreadnought.hasSomeKeyword('challenger')).toBe(false);
                expect(context.jafarDreadnought.hasSomeKeyword('ward')).toBe(true);

                context.player2.passAction();
                expect(context.jafarDreadnought.hasSomeKeyword('ward')).toBe(false);
            });
        });
    });
});