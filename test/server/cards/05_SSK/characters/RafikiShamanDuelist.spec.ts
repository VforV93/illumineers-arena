describe('Rafiki Shaman Duelist', function () {
    integration(function (contextRef) {
        describe('[SURPRISING SKILL] When you play this character, he gains Challenger +4 this turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['rafiki_shaman duelist'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'yzma_scary beyond all reason', exerted: true }]
                    }
                });
            });

            it('should banish a character that only Challenger +4 can reach', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.rafikiShamanDuelist);
                context.player1.clickPrompt('Play Rafiki');

                // Rafiki has Rush and Challenger +4: S=1+4=5 vs Yzma W=5 → banished
                context.player1.clickCard(context.rafikiShamanDuelist);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                expect(context.yzmaScaryBeyondAllReason).toBeInZone('discard');
            });
        });
    });
});
