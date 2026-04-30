describe('Grumpy Skeptical Knight', function () {
    integration(function (contextRef) {
        describe('[BOON OF RESILIENCE] While one of your Knight characters is at a location, that character gains Resist +2.', function () {
            describe('when a Knight character is at a location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['grumpy_skeptical knight'],
                            location: [{ card: 'sugar rush speedway_starting line', charactersIn: ['grumpy_skeptical knight'] }]
                        },
                        player2: {
                            character: ['basil_practiced detective']
                        }
                    });
                });

                it('should grant Resist +2 to Grumpy while at a location', function () {
                    const { context } = contextRef;

                    expect(context.grumpySkepticalKnight.hasSomeKeyword('resist')).toBeTrue();
                });
            });

            describe('when no Knight character is at a location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['grumpy_skeptical knight'],
                            location: ['sugar rush speedway_starting line']
                        },
                        player2: {}
                    });
                });

                it('should not grant Resist when no Knight is at a location', function () {
                    const { context } = contextRef;

                    expect(context.grumpySkepticalKnight.hasSomeKeyword('resist')).toBeFalse();
                });
            });
        });

        describe('[BURST OF SPEED] During your turn, this character gains Evasive.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['grumpy_skeptical knight']
                    },
                    player2: {}
                });
            });

            it('should have Evasive during player1\'s turn', function () {
                const { context } = contextRef;

                expect(context.grumpySkepticalKnight.hasSomeKeyword('evasive')).toBeTrue();
            });

            it('should not have Evasive during opponent\'s turn', function () {
                const { context } = contextRef;

                context.player1.passAction();

                expect(context.grumpySkepticalKnight.hasSomeKeyword('evasive')).toBeFalse();
            });
        });
    });
});
