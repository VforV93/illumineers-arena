describe('Rapunzel\'s Tower - Secluded Prison', function () {
    integration(function (contextRef) {
        describe('[SAFE AND SOUND] Characters get +3 <WILLPOWER> while here.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: ['rapunzel\'s tower_secluded prison'],
                        character: ['elsa_snow queen', 'flounder_voice of reason'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should grant +3 willpower to characters at this location', function () {
                const { context } = contextRef;

                const elsaWpBefore = context.elsaSnowQueen.getWillpower();

                // Move Elsa to Rapunzel's Tower
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.rapunzelsTowerSecludedPrison);

                expect(context.elsaSnowQueen.getWillpower()).toBe(elsaWpBefore + 3);
            });

            it('should not grant +3 willpower to characters not at this location', function () {
                const { context } = contextRef;

                const flounderWpBefore = context.flounderVoiceOfReason.getWillpower();

                // Flounder is not at the location
                expect(context.flounderVoiceOfReason.getWillpower()).toBe(flounderWpBefore);
            });
        });
    });
});
