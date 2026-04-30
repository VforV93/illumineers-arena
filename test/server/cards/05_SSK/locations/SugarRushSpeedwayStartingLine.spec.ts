describe('Sugar Rush Speedway - Starting Line', function () {
    integration(function (contextRef) {
        describe('[ON YOUR MARKS!] Once per turn, you may <EXERT> chosen character here and deal them 1 damage to move them to another location for free.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: [
                            {
                                card: 'sugar rush speedway_starting line',
                                charactersIn: ['elsa_snow queen']
                            },
                            'rapunzel\'s tower_secluded prison'
                        ],
                        character: ['elsa_snow queen'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should exert and deal 1 damage to the character then move them to another location for free', function () {
                const { context } = contextRef;

                // Use the activated ability: exert Elsa, deal 1 damage, move to Rapunzel's Tower
                context.player1.clickCard(context.sugarRushSpeedwayStartingLine);
                context.player1.clickPrompt('[ON YOUR MARKS!] Once per turn, you may <EXERT> chosen character here and deal them 1 damage to move them to another location for free.');

                // Select Elsa as the character to exert+damage
                context.player1.clickCard(context.elsaSnowQueen);

                // Select Rapunzel's Tower as the destination
                context.player1.clickCard(context.rapunzelsTowerSecludedPrison);

                expect(context.elsaSnowQueen.exerted).toBe(true);
                expect(context.elsaSnowQueen.damage).toBe(1);
                expect(context.elsaSnowQueen.isInLocation(context.rapunzelsTowerSecludedPrison)).toBe(true);
            });
        });
    });
});
