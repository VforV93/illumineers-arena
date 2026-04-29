describe('Rat Capone Rodent Gangster', function () {
    integration(function (contextRef) {
        describe('[SHADAAP!] - gets +3 Strength while undamaged', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['rat capone_rodent gangster'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should have +3 Strength when undamaged (base 2, total 5)', function () {
                const { context } = contextRef;

                expect(context.ratCaponeRodentGangster.damage).toBe(0);
                // base Strength 2 + 3 bonus = 5
                expect(context.ratCaponeRodentGangster.getStrength()).toBe(5);
            });
        });

        describe('[SHADAAP!] - loses bonus when damaged', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'rat capone_rodent gangster', damage: 1 }],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should revert to base Strength 2 when damaged', function () {
                const { context } = contextRef;

                expect(context.ratCaponeRodentGangster.damage).toBe(1);
                expect(context.ratCaponeRodentGangster.getStrength()).toBe(2);
            });
        });
    });
});
