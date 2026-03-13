describe('Flash - Records Specialist', function() {
    integration(function(contextRef) {
        describe('Flash [HOLD... YOUR HORSES] This character enters play exerted.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['flash_records specialist'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should enter play exerted', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.flashRecordsSpecialist);
                context.player1.clickPrompt('Play Flash');

                expect(context.flashRecordsSpecialist).toBeInZone('character');
                expect(context.flashRecordsSpecialist.exerted).toBeTrue();
            });
        });

        describe('Flash [DEEP RESEARCH] Whenever this character quests, you may give chosen Detective character +2 strength this turn.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'flash_records specialist',
                            'basil_practiced detective',
                            'elsa_snow queen'
                        ],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should let player give +2 strength to a Detective character when questing', function () {
                const { context } = contextRef;

                const basilBaseStrength = context.basilPracticedDetective.getStrength();
                const elsaBaseStrength = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.flashRecordsSpecialist);
                context.player1.clickPrompt('Quest');

                // Only Detective characters should be selectable
                expect(context.player1).toBeAbleToSelect(context.basilPracticedDetective);
                expect(context.player1).toBeAbleToSelectNoneOf([context.elsaSnowQueen]);
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');

                context.player1.clickCard(context.basilPracticedDetective);

                // Basil should have +2 strength this turn
                expect(context.basilPracticedDetective.getStrength()).toBe(basilBaseStrength + 2);
                // Elsa should be unaffected
                expect(context.elsaSnowQueen.getStrength()).toBe(elsaBaseStrength);

                // Bonus expires after this turn
                context.player1.passAction();
                context.player2.passAction();

                expect(context.basilPracticedDetective.getStrength()).toBe(basilBaseStrength);
            });

            it('should allow declining the ability when questing', function () {
                const { context } = contextRef;

                const basilBaseStrength = context.basilPracticedDetective.getStrength();

                context.player1.clickCard(context.flashRecordsSpecialist);
                context.player1.clickPrompt('Quest');

                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                // Basil should be unaffected
                expect(context.basilPracticedDetective.getStrength()).toBe(basilBaseStrength);
            });
        });
    });
});
