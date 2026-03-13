describe('Elisa Maza Intrepid Investigator', function() {
    integration(function(contextRef) {
        describe('Elisa Maza Intrepid Investigator\'s ability [SPECIAL DETAIL] While you have 2 or more other characters with 5 strength or more, this character gets +2 strength.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'elisa maza_intrepid investigator',  // base strength 4
                            'willie the giant_ghost of christmas present',  // strength 7
                            'penumbra_moon alien'                            // strength 7
                        ],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should give +2 strength when 2 or more other characters with 5+ strength are in play', function () {
                const { context } = contextRef;

                // Both Willie and Penumbra have strength >= 5
                // Elisa should get +2 strength: base 4 + 2 = 6
                expect(context.elisaMazaIntrepidInvestigator.getStrength()).toBe(6);
            });
        });

        describe('Elisa Maza Intrepid Investigator\'s ability [SPECIAL DETAIL] - condition not met', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'elisa maza_intrepid investigator',
                            'willie the giant_ghost of christmas present'  // only 1 other character with 5+ strength
                        ],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not give +2 strength with fewer than 2 qualifying characters', function () {
                const { context } = contextRef;

                // Only 1 character with 5+ strength - condition not met
                // Elisa should have base strength: 4
                expect(context.elisaMazaIntrepidInvestigator.getStrength()).toBe(4);
            });
        });
    });
});
