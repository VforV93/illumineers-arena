describe('Fat Cat\'s Club Seedy Headquarters', function () {
    integration(function (contextRef) {
        describe('enters play correctly', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['fat cat\'s club_seedy headquarters'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should enter play with correct stats', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.fatCatsClubSeedyHeadquarters);
                context.player1.clickPrompt('Play Fat Cat\'s Club');

                expect(context.fatCatsClubSeedyHeadquarters).toBeInZone('location');
                expect(context.fatCatsClubSeedyHeadquarters.getWillpower()).toBe(6);
                expect(context.fatCatsClubSeedyHeadquarters.getQuestValue()).toBe(2);
            });
        });
    });
});
