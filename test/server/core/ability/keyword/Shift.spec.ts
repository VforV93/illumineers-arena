describe('Shift Keyword', function() {
    integration(function(contextRef) {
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


        describe('Shift ability correctly work when played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'lady_decisive dog'
                        ],
                        hand: [
                            'lady_miss park avenue'
                        ]
                    },
                    player2: {
                    }
                });
            });

            it('should not be able to target `the queen_cruelest of all`', function () {
                const { context } = contextRef;

                // Play Lady Miss Park Avenue and give `Ward` to `Lady Decisive Dog`
                context.player1.clickCard(context.ladyMissParkAvenue);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Lady',
                    'Play Lady with Shift',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Lady with Shift');


                context.player1.clickCard(context.ladyDecisiveDog);

                // Should not have prompt to choose an ability to resolve as lady decisive dog is shifted and should not trigger
                expect(context.player1).not.toHavePrompt('Choose an ability to resolve:');
            });
        });
    });
});