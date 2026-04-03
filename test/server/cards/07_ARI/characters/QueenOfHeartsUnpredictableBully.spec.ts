describe('Queen of Hearts - Unpredictable Bully', function() {
    integration(function(contextRef) {
        describe('[IF I LOSE MY TEMPER...] Whenever another character is played, put a damage counter on them', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['queen of hearts_unpredictable bully'],
                        hand: ['abu_mischievous monkey']
                    },
                    player2: {
                        hand: ['elsa_snow queen']
                    }
                });
            });

            it('should put a damage counter on a character played by the controller', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.abuMischievousMonkey);
                context.player1.clickPrompt('Play Abu');

                expect(context.abuMischievousMonkey).toBeInZone('character');
                expect(context.abuMischievousMonkey.damage).toBe(1);
            });

            it('should put a damage counter on a character played by the opponent', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.elsaSnowQueen);
                context.player2.clickPrompt('Play Elsa');

                expect(context.elsaSnowQueen).toBeInZone('character');
                expect(context.elsaSnowQueen.damage).toBe(1);
            });

            it('should NOT put a damage counter on Queen of Hearts herself', function () {
                const { context } = contextRef;

                // Queen is already in play, verify she has 0 damage
                expect(context.queenOfHeartsUnpredictableBully.damage).toBe(0);
            });
        });
    });
});
