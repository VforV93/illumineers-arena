describe('Minnie Mouse Dazzling Dancer', function () {
    integration(function (contextRef) {
        describe('[DANCE-OFF] Whenever this character or one of your characters named Mickey Mouse challenges another character, gain 1 lore.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['minnie mouse_dazzling dancer']
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should gain 1 lore when this character challenges another character', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                context.player1.clickCard(context.minnieMouseDazzlingDancer);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.player1.lore).toBe(initialLore + 1);
            });
        });
    });
});
