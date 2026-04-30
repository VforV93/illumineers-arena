describe('Anna Mystical Majesty', function () {
    integration(function (contextRef) {
        describe('[EXCEPTIONAL POWER] When you play this character, exert all opposing characters.', function () {
            describe('when opponent has ready characters', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['anna_mystical majesty'],
                            inkwell: 10
                        },
                        player2: {
                            character: ['elsa_snow queen', 'yzma_scary beyond all reason']
                        }
                    });
                });

                it('should exert all opposing characters', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.exerted).toBe(false);
                    expect(context.yzmaScaryBeyondAllReason.exerted).toBe(false);

                    context.player1.clickCard(context.annaMysticalMajesty);
                    context.player1.clickPrompt('Play Anna');

                    expect(context.elsaSnowQueen.exerted).toBe(true);
                    expect(context.yzmaScaryBeyondAllReason.exerted).toBe(true);
                    expect(context.annaMysticalMajesty).toBeInZone('character');
                });
            });

            describe('when opponent has no characters', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['anna_mystical majesty'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should resolve without error when no opposing characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.annaMysticalMajesty);
                    context.player1.clickPrompt('Play Anna');

                    expect(context.annaMysticalMajesty).toBeInZone('character');
                });
            });
        });
    });
});
