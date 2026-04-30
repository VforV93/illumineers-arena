describe('Poor Unfortunate Souls', function () {
    integration(function (contextRef) {
        describe('Return chosen character with cost 2 or less to their player\'s hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['poor unfortunate souls'],
                        inkwell: 5
                    },
                    player2: {
                        // anna cost:2 ≤ 2 → targetable; elsa cost:3 > 2 → not targetable
                        character: ['anna_braving the storm', 'elsa_snow queen']
                    }
                });
            });

            it('should return chosen character with cost 2 or less to hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.poorUnfortunateSouls);
                context.player1.clickPrompt('Play Poor Unfortunate Souls');

                // Only Anna (cost:2) is selectable; Elsa (cost:3) is not
                expect(context.player1).toBeAbleToSelectExactly([context.annaBravingTheStorm]);
                context.player1.clickCard(context.annaBravingTheStorm);

                expect(context.annaBravingTheStorm).toBeInZone('hand');
                expect(context.elsaSnowQueen).toBeInZone('character');
            });
        });

        describe('can target own characters with cost 2 or less', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['poor unfortunate souls'],
                        // Pete cost:2 ≤ 2 → targetable
                        character: ['pete_born to cheat'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should return own character with cost 2 or less to hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.poorUnfortunateSouls);
                context.player1.clickPrompt('Play Poor Unfortunate Souls');

                expect(context.player1).toBeAbleToSelectExactly([context.peteBornToCheat]);
                context.player1.clickCard(context.peteBornToCheat);

                expect(context.peteBornToCheat).toBeInZone('hand');
            });
        });
    });
});
