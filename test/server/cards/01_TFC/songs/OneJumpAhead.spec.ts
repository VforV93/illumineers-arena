describe('One Jump Ahead', function () {
    integration(function (contextRef) {
        describe('Put the top card of your deck into your inkwell facedown and exerted', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['one jump ahead'],
                        deck: ['elsa_snow queen', 'pete_born to cheat'],
                        inkwell: 2
                    },
                    player2: {}
                });
            });

            it('should put the top card of deck into inkwell', function () {
                const { context } = contextRef;

                const inkwellSizeBefore = context.player1.inkwell.length;

                context.player1.clickCard(context.oneJumpAhead);
                context.player1.clickPrompt('Play One Jump Ahead');

                expect(context.player1.inkwell.length).toBe(inkwellSizeBefore + 1);
                // Top card (elsa) moved to inkwell
                expect(context.elsaSnowQueen).toBeInZone('inkwell');
                expect(context.peteBornToCheat).toBeInZone('deck');
            });
        });
    });
});
