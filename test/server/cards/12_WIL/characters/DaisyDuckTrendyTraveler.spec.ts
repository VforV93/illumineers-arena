describe('Daisy Duck Trendy Traveler', function () {
    integration(function (contextRef) {
        describe('[Break Is Over] - readies another character when a character was played this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['daisy duck_trendy traveler', { card: 'elsa_snow queen', exerted: true }],
                        hand: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should trigger and ready another character when triggered', function () {
                const { context } = contextRef;

                // Play Basil to satisfy "played a character this turn"
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Play Basil');

                // Quest Daisy
                context.player1.clickCard(context.daisyDuckTrendyTraveler);
                context.player1.clickPrompt('Quest');

                // Break Is Over fires — optional Trigger/Pass
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Select Elsa (exerted) to ready
                expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa is now ready
                expect(context.elsaSnowQueen.exerted).toBeFalse();
            });
        });

        describe('[Break Is Over] - readied character cannot quest this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['daisy duck_trendy traveler', { card: 'elsa_snow queen', exerted: true }],
                        hand: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should prevent the readied character from questing for the rest of the turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Play Basil');

                context.player1.clickCard(context.daisyDuckTrendyTraveler);
                context.player1.clickPrompt('Quest');

                context.player1.clickPrompt('Trigger');
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa is ready but cannot quest this turn
                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.player1).not.toHaveEnabledPromptButton('Quest');
            });
        });

        describe('[Break Is Over] - passing does not ready the character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['daisy duck_trendy traveler', { card: 'elsa_snow queen', exerted: true }],
                        hand: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not ready any character when ability is passed', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Play Basil');

                context.player1.clickCard(context.daisyDuckTrendyTraveler);
                context.player1.clickPrompt('Quest');

                context.player1.clickPrompt('Pass');

                // Elsa remains exerted
                expect(context.elsaSnowQueen.exerted).toBeTrue();
            });
        });

        describe('[Break Is Over] - does not trigger when no character played this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['daisy duck_trendy traveler', { card: 'elsa_snow queen', exerted: true }],
                        inkwell: 0
                    },
                    player2: {}
                });
            });

            it('should not trigger when no character was played this turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.daisyDuckTrendyTraveler);
                context.player1.clickPrompt('Quest');

                // No Trigger/Pass prompt — condition not met
                expect(context.elsaSnowQueen.exerted).toBeTrue();
            });
        });
    });
});
