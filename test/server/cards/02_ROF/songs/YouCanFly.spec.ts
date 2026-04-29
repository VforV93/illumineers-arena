describe('You Can Fly!', function () {
    integration(function (contextRef) {
        describe('Chosen character gains Evasive until start of your next turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['you can fly!'],
                        character: ['elsa_snow queen'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should grant chosen character Evasive', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.youCanFly);
                context.player1.clickPrompt('Play You Can Fly!');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.hasSomeKeyword('evasive')).toBeTrue();
            });

            it('should remove Evasive at start of player1 next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.youCanFly);
                context.player1.clickPrompt('Play You Can Fly!');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.hasSomeKeyword('evasive')).toBeTrue();

                context.player1.passAction();
                context.player2.passAction();

                expect(context.elsaSnowQueen.hasSomeKeyword('evasive')).toBeFalse();
            });
        });

        describe('can target opponent characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['you can fly!'],
                        inkwell: 3
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should grant Evasive to opponent character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.youCanFly);
                context.player1.clickPrompt('Play You Can Fly!');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.hasSomeKeyword('evasive')).toBeTrue();
            });
        });
    });
});
