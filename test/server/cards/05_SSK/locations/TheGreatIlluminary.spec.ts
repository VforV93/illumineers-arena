describe('The Great Illuminary - Radiant Ballroom', function () {
    integration(function (contextRef) {
        describe('[WARM WELCOME] Characters with Support get +1 <LORE> and +2 <WILLPOWER> while here.', function () {
            describe('when a Support character is at this location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            location: ['the great illuminary_radiant ballroom'],
                            character: ['basil_practiced detective', 'elsa_snow queen'],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should grant +1 lore and +2 willpower to Support characters here', function () {
                    const { context } = contextRef;

                    const basilLoreBefore = context.basilPracticedDetective.getQuestValue();
                    const basilWpBefore = context.basilPracticedDetective.getWillpower();

                    // Move Basil (has Support) to the location
                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Move to Location');
                    context.player1.clickCard(context.theGreatIlluminaryRadiantBallroom);

                    expect(context.basilPracticedDetective.getQuestValue()).toBe(basilLoreBefore + 1);
                    expect(context.basilPracticedDetective.getWillpower()).toBe(basilWpBefore + 2);
                });

                it('should not buff non-Support characters at this location', function () {
                    const { context } = contextRef;

                    const elsaLoreBefore = context.elsaSnowQueen.getQuestValue();
                    const elsaWpBefore = context.elsaSnowQueen.getWillpower();

                    // Move Elsa (no Support) to the location
                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickPrompt('Move to Location');
                    context.player1.clickCard(context.theGreatIlluminaryRadiantBallroom);

                    expect(context.elsaSnowQueen.getQuestValue()).toBe(elsaLoreBefore);
                    expect(context.elsaSnowQueen.getWillpower()).toBe(elsaWpBefore);
                });
            });
        });
    });
});
