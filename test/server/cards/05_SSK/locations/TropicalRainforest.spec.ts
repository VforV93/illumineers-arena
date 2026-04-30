describe('Tropical Rainforest - Jaguar Lair', function () {
    integration(function (contextRef) {
        describe('[SNACK TIME] Opposing damaged characters gain Reckless.', function () {
            describe('when opponent has damaged and undamaged characters', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            location: ['tropical rainforest_jaguar lair']
                        },
                        player2: {
                            character: [
                                { card: 'elsa_snow queen', damage: 1 },
                                'flounder_voice of reason'
                            ]
                        }
                    });
                });

                it('should give Reckless to opposing damaged characters', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.hasSomeKeyword('reckless')).toBe(true);
                });

                it('should not give Reckless to opposing undamaged characters', function () {
                    const { context } = contextRef;

                    expect(context.flounderVoiceOfReason.hasSomeKeyword('reckless')).toBe(false);
                });
            });

            describe('when player1 has a damaged character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            location: ['tropical rainforest_jaguar lair'],
                            character: [{ card: 'doc_bold knight', damage: 1 }]
                        },
                        player2: {}
                    });
                });

                it('should not give Reckless to player1 own damaged characters', function () {
                    const { context } = contextRef;

                    expect(context.docBoldKnight.hasSomeKeyword('reckless')).toBe(false);
                });
            });
        });
    });
});
