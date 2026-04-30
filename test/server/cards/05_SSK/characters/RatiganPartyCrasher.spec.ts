describe('Ratigan Party Crasher', function () {
    integration(function (contextRef) {
        describe('[DELIGHTFULLY WICKED] Your damaged characters get +2 Strength.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'ratigan_party crasher',
                            { card: 'basil_practiced detective', damage: 1 }
                        ]
                    }
                });
            });

            it('should give +2 strength to damaged friendly characters', function () {
                const { context } = contextRef;

                // Basil normally has S=2; with damage and Ratigan's effect, S=4
                expect(context.basilPracticedDetective.getStrength()).toBe(4);
            });

            it('should not affect undamaged characters', function () {
                const { context } = contextRef;

                // Ratigan himself is undamaged → no +2 strength from his own ability
                expect(context.ratiganPartyCrasher.getStrength()).toBe(5);
            });
        });
    });
});
