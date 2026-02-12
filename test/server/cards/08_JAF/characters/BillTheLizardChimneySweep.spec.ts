describe('Bill the Lizard - Chimney Sweep', function() {
    integration(function(contextRef) {
        describe('[NOTHING TO IT] While another character in play has damage, this character gains Evasive.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'bill the lizard_chimney sweep',
                            { card: 'reuben_sandwich expert', damage: 1 }
                        ],
                        deck: ['elsa_snow queen', 'doc_bold knight']
                    },
                    player2: {
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should gain Evasive while another character has damage', function () {
                const { context } = contextRef;

                const bill = context.billTheLizardChimneySweep;
                expect(context.reubenSandwichExpert.damage).toBe(1);
                expect(bill.hasSomeKeyword('evasive')).toBe(true);
            });
        });

        describe('[NOTHING TO IT] should NOT have Evasive when no other character has damage', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['bill the lizard_chimney sweep', 'reuben_sandwich expert'],
                        deck: ['elsa_snow queen', 'doc_bold knight']
                    },
                    player2: {
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should not have Evasive when no character has damage', function () {
                const { context } = contextRef;

                const bill = context.billTheLizardChimneySweep;
                expect(bill.hasSomeKeyword('evasive')).toBe(false);
            });
        });
    });
});
