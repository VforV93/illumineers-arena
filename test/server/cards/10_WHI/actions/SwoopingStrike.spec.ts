describe('Swooping Strike', function() {
    integration(function(contextRef) {
        // Note: Each opponent chooses and exerts one of their ready characters
        describe('Swooping Strike basic functionality', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['swooping strike'],
                        inkwell: 1
                    },
                    player2: {
                        character: ['elsa_snow queen', 'basil_practiced detective']
                    }
                });
            });

            it('should be playable and force opponent to exert a character', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.exerted).toBe(false);
                expect(context.basilPracticedDetective.exerted).toBe(false);

                context.player1.clickCard(context.swoopingStrike);
                context.player1.clickPrompt('Play Swooping Strike');

                // Opponent should choose which character to exert
                expect(context.player2).toBeAbleToSelectExactly([context.elsaSnowQueen, context.basilPracticedDetective]);
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.exerted).toBe(true);
                expect(context.basilPracticedDetective.exerted).toBe(false);
                expect(context.swoopingStrike).toBeInZone('discard');
            });

            it('should allow opponent to choose which character to exert', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.swoopingStrike);
                context.player1.clickPrompt('Play Swooping Strike');

                // Opponent chooses Basil instead
                context.player2.clickCard(context.basilPracticedDetective);

                expect(context.elsaSnowQueen.exerted).toBe(false);
                expect(context.basilPracticedDetective.exerted).toBe(true);
                expect(context.swoopingStrike).toBeInZone('discard');
            });
        });

        describe('Swooping Strike with one ready character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['swooping strike'],
                        inkwell: 1
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should force opponent to exert their only character', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.exerted).toBe(false);

                context.player1.clickCard(context.swoopingStrike);
                context.player1.clickPrompt('Play Swooping Strike');

                // Opponent should only be able to select the one character
                expect(context.player2).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.exerted).toBe(true);
                expect(context.swoopingStrike).toBeInZone('discard');
            });
        });

        describe('Swooping Strike with no ready characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['swooping strike'],
                        inkwell: 1
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should be playable even when opponent has no characters', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.swoopingStrike);
                context.player1.clickPrompt('Play Swooping Strike');

                // Card should still go to discard
                expect(context.swoopingStrike).toBeInZone('discard');
            });
        });

        describe('Swooping Strike with already exerted characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['swooping strike'],
                        inkwell: 1
                    },
                    player2: {
                        character: ['elsa_snow queen', 'basil_practiced detective', 'stitch_carefree surfer']
                    }
                });
            });

            it('should only allow selecting ready characters, not exerted ones', function () {
                const { context } = contextRef;

                // Manually exert one character
                context.elsaSnowQueen.exerted = true;

                context.player1.clickCard(context.swoopingStrike);
                context.player1.clickPrompt('Play Swooping Strike');

                // Opponent should only be able to select ready characters
                expect(context.player2).toBeAbleToSelectExactly([context.basilPracticedDetective, context.stitchCarefreeSurfer]);
                context.player2.clickCard(context.basilPracticedDetective);

                expect(context.elsaSnowQueen.exerted).toBe(true); // Was already exerted
                expect(context.basilPracticedDetective.exerted).toBe(true);
                expect(context.stitchCarefreeSurfer.exerted).toBe(false);
                expect(context.swoopingStrike).toBeInZone('discard');
            });
        });

        describe('Swooping Strike with all characters exerted', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['swooping strike'],
                        inkwell: 1
                    },
                    player2: {
                        character: ['elsa_snow queen', 'basil_practiced detective']
                    }
                });
            });

            it('should be playable but have no effect when all opponent characters are exerted', function () {
                const { context } = contextRef;

                // Manually exert all characters
                context.elsaSnowQueen.exerted = true;
                context.basilPracticedDetective.exerted = true;

                context.player1.clickCard(context.swoopingStrike);
                context.player1.clickPrompt('Play Swooping Strike');

                // Both should still be exerted
                expect(context.elsaSnowQueen.exerted).toBe(true);
                expect(context.basilPracticedDetective.exerted).toBe(true);
                expect(context.swoopingStrike).toBeInZone('discard');
            });
        });
    });
});
