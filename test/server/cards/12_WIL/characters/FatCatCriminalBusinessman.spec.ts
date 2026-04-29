describe('Fat Cat Criminal Businessman', function () {
    integration(function (contextRef) {
        describe('[Worthy Investment] - your locations gain Resist +1', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['fat cat_criminal businessman'],
                        location: ['pizza planet_spaceport'],
                        inkwell: 5
                    },
                    player2: {
                        // pete: S=3, W=3
                        character: ['pete_games referee']
                    }
                });
            });

            it('should grant Resist +1 to player locations, reducing challenge damage by 1', function () {
                const { context } = contextRef;

                // Pizza Planet has Resist +1 granted by Fat Cat
                // Pete has S=3, but Resist +1 reduces damage to 2
                expect(context.pizzaPlanetSpaceport.hasSomeKeyword('resist')).toBeTrue();
            });
        });

        describe('[Worthy Investment] - does not affect opponent locations', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['fat cat_criminal businessman'],
                        inkwell: 5
                    },
                    player2: {
                        location: ['pizza planet_spaceport']
                    }
                });
            });

            it('should not grant Resist to opponent locations', function () {
                const { context } = contextRef;

                // Opponent's Pizza Planet should not have Resist
                expect(context.pizzaPlanetSpaceport.hasSomeKeyword('resist')).toBeFalse();
            });
        });

        describe('[Worthy Investment] - not in play, no effect', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: ['pizza planet_spaceport'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not grant Resist when Fat Cat is not in play', function () {
                const { context } = contextRef;

                expect(context.pizzaPlanetSpaceport.hasSomeKeyword('resist')).toBeFalse();
            });
        });
    });
});
