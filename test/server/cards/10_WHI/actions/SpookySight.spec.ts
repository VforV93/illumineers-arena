describe('Spooky Sight', function() {
    integration(function(contextRef) {
        describe('Spooky Sight action ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['spooky sight'],
                        inkwell: 6,
                        character: [
                            'stitch_carefree surfer',  // 7 cost
                            'elsa_snow queen',  // 3 cost
                            'doc_bold knight'  // 2 cost
                        ]
                    },
                    player2: {
                        character: [
                            'tinker bell_tiny tactician',  // 3 cost
                            'hades_infernal schemer',  // 7 cost
                            'captain hook_forceful duelist'  // 1 cost
                        ]
                    }
                });
            });

            it('should put all characters with cost 3 or less into inkwells', function () {
                const { context } = contextRef;

                const spookySight = context.spookySight;
                const stitch = context.stitchCarefreeSurfer;
                const elsa = context.elsaSnowQueen;
                const doc = context.docBoldKnight;
                const tinkerBell = context.tinkerBellTinyTactician;
                const hades = context.hadesInfernalSchemer;
                const captainHook = context.captainHookForcefulDuelist;

                const player1InkwellBefore = context.player1.inkwell.length;
                const player2InkwellBefore = context.player2.inkwell.length;

                context.player1.clickCard(spookySight);
                context.player1.clickPrompt('Play Spooky Sight');

                // Characters with cost 3 or less should be in inkwell
                expect(elsa).toBeInZone('inkwell');
                expect(doc).toBeInZone('inkwell');
                expect(tinkerBell).toBeInZone('inkwell');
                expect(captainHook).toBeInZone('inkwell');

                // Characters with cost > 3 should still be in play
                expect(stitch).toBeInZone('character');
                expect(hades).toBeInZone('character');

                // Check that inkwell counts increased correctly
                expect(context.player1.inkwell.length).toBe(player1InkwellBefore + 2); // elsa + doc
                expect(context.player2.inkwell.length).toBe(player2InkwellBefore + 2); // tinkerBell + captainHook

                // Spooky Sight should be in discard
                expect(spookySight).toBeInZone('discard');
            });
        });

        describe('Spooky Sight with no valid targets', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['spooky sight'],
                        inkwell: 6,
                        character: ['stitch_carefree surfer']  // 7 cost, won't be affected
                    },
                    player2: {
                        character: ['hades_infernal schemer']  // 7 cost, won't be affected
                    }
                });
            });

            it('should not affect characters with cost > 3', function () {
                const { context } = contextRef;

                const spookySight = context.spookySight;
                const stitch = context.stitchCarefreeSurfer;
                const hades = context.hadesInfernalSchemer;

                context.player1.clickCard(spookySight);
                context.player1.clickPrompt('Play Spooky Sight');

                // No characters should be affected
                expect(stitch).toBeInZone('character');
                expect(hades).toBeInZone('character');

                // Spooky Sight should still be in discard
                expect(spookySight).toBeInZone('discard');
            });
        });
    });
});
