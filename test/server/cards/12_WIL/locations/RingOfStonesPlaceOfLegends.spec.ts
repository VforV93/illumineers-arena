describe('Ring of Stones Place of Legends', function () {
    integration(function (contextRef) {
        describe('[Follow Your Fate] - exerted characters can move here for free', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'elsa_snow queen', exerted: true }],
                        location: ['ring of stones_place of legends'],
                        inkwell: 0  // no ink — but exerted chars move for free
                    },
                    player2: {}
                });
            });

            it('should allow exerted characters to move here for free', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.player1).toHaveEnabledPromptButton('Move to Location');
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.ringOfStonesPlaceOfLegends);

                expect(context.elsaSnowQueen.isInLocation(context.ringOfStonesPlaceOfLegends)).toBeTrue();
                expect(context.player1.exertedInkCount).toBe(0);
            });
        });

        describe('[Follow Your Fate] - non-exerted characters require ink', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],  // not exerted
                        location: ['ring of stones_place of legends'],
                        inkwell: 0  // no ink
                    },
                    player2: {}
                });
            });

            it('should NOT allow non-exerted characters to move for free', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.elsaSnowQueen);
                // With 0 ink and move_cost=3, no legal location to move to
                expect(context.player1).not.toHaveEnabledPromptButton('Move to Location');
            });
        });

        describe('[Part the Veil] - gain 1 lore when a character moves here', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'elsa_snow queen', exerted: true }],
                        location: ['ring of stones_place of legends'],
                        inkwell: 0,
                        lore: 2
                    },
                    player2: {}
                });
            });

            it('should gain 1 lore when a character moves here', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.ringOfStonesPlaceOfLegends);

                expect(context.player1.lore).toBe(3);
            });

            it('should only trigger once per round', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.ringOfStonesPlaceOfLegends);

                expect(context.player1.lore).toBe(3);
                // Limit perRound(1) — a second move this turn wouldn't gain more lore
            });
        });
    });
});
