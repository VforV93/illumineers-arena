describe('Ursula\'s Lair Eye of the Storm', function () {
    integration(function (contextRef) {
        describe('[SLIPPERY HALLS] Whenever a character is banished in a challenge while here, you may return them to your hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Elsa W:3; yzma S:4 ≥ W:3 → elsa banished in challenge
                        character: [{ card: 'elsa_snow queen', exerted: true }],
                        location: [{ card: 'ursula\'s lair_eye of the storm', charactersIn: ['elsa_snow queen'] }]
                    },
                    player2: {
                        // Yzma S:4; elsa S:2 < W:4 → yzma not banished
                        character: ['yzma_scary beyond all reason']
                    }
                });
            });

            it('should return banished character to hand when Trigger chosen', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.elsaSnowQueen);

                // Optional trigger: Trigger/Pass
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.elsaSnowQueen).toBeInZone('hand');
            });

            it('should leave banished character in discard when Pass chosen', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.elsaSnowQueen);

                context.player1.clickPrompt('Pass');

                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });

        describe('[SEAT OF POWER] Characters named Ursula get +1 <STRENGTH> while here', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // ursula_sea witch base S:3; +1 from SEAT OF POWER = 4 while at location
                        character: ['ursula_sea witch'],
                        location: [{ card: 'ursula\'s lair_eye of the storm', charactersIn: ['ursula_sea witch'] }]
                    },
                    player2: {}
                });
            });

            it('should give +1 strength to Ursula characters at this location', function () {
                const { context } = contextRef;

                // ursula_sea witch base S:3, +1 from SEAT OF POWER = 4
                expect(context.ursulaSeaWitch.getStrength()).toBe(4);
            });
        });
    });
});
