describe('Promising Lead', function() {
    integration(function(contextRef) {
        describe('Promising Lead - chosen character gets +1 strength and gains Support this turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['promising lead'],
                        character: ['elsa_snow queen'],
                        inkwell: 3
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should give chosen character +1 strength and Support for this turn', function () {
                const { context } = contextRef;

                const elsaStrengthBefore = context.elsaSnowQueen.getStrength();
                expect(context.elsaSnowQueen.hasSomeKeyword('support')).toBeFalse();

                context.player1.clickCard(context.promisingLead);
                context.player1.clickPrompt('Play Promising Lead');

                // Both own and opponent's characters should be selectable
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.docBoldKnight]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should have +1 strength and Support
                expect(context.elsaSnowQueen.getStrength()).toBe(elsaStrengthBefore + 1);
                expect(context.elsaSnowQueen.hasSomeKeyword('support')).toBeTrue();

                // Effect should expire after the turn
                context.player1.passAction();
                expect(context.elsaSnowQueen.getStrength()).toBe(elsaStrengthBefore);
                expect(context.elsaSnowQueen.hasSomeKeyword('support')).toBeFalse();
            });
        });
    });
});
