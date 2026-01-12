describe('John Silver - Alien Pirate', function() {
    integration(function(contextRef) {
        describe('John Silver Alien Pirate [PICK YOUR FIGHTS] ability when played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['john silver_alien pirate'],
                        inkwell: 6
                    },
                    player2: {
                        character: ['stitch_carefree surfer']
                    }
                });
            });

            it('should target chosen opposing character when played and give Reckless on their next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.johnSilverAlienPirate);
                context.player1.clickPrompt('Play John Silver');

                // Should be able to select the opposing character
                expect(context.player1).toBeAbleToSelectExactly([context.stitchCarefreeSurfer]);
                context.player1.clickCard(context.stitchCarefreeSurfer);

                // John Silver should be in play
                expect(context.johnSilverAlienPirate).toBeInZone('character');

                // Before passing turn, Stitch should not have Reckless
                expect(context.stitchCarefreeSurfer.hasSomeKeyword('reckless')).toBe(false);

                // Pass to player 2's turn
                context.player1.passAction();

                // Stitch should now have Reckless during player 2's turn
                expect(context.stitchCarefreeSurfer.hasSomeKeyword('reckless')).toBe(true);
            });
        });

        describe('John Silver Alien Pirate [PICK YOUR FIGHTS] ability when questing', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['john silver_alien pirate']
                    },
                    player2: {
                        character: ['stitch_carefree surfer']
                    }
                });
            });

            it('should target chosen opposing character when questing and give Reckless on their next turn', function () {
                const { context } = contextRef;

                context.johnSilverAlienPirate.ready();
                context.player1.clickCard(context.johnSilverAlienPirate);
                context.player1.clickPrompt('Quest');

                // Should be able to select the opposing character
                expect(context.player1).toBeAbleToSelectExactly([context.stitchCarefreeSurfer]);
                context.player1.clickCard(context.stitchCarefreeSurfer);

                // John Silver should have quested
                expect(context.johnSilverAlienPirate.exerted).toBe(true);

                // Before passing turn, Stitch should not have Reckless
                expect(context.stitchCarefreeSurfer.hasSomeKeyword('reckless')).toBe(false);

                // Pass to player 2's turn
                context.player1.passAction();

                // Stitch should now have Reckless during player 2's turn
                expect(context.stitchCarefreeSurfer.hasSomeKeyword('reckless')).toBe(true);
            });
        });
    });
});
