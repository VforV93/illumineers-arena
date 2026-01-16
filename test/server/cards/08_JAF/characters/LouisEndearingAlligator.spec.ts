describe('Louis - Endearing Alligator', function() {
    integration(function(contextRef) {
        describe('Louis Endearing Alligator [SENSITIVE SOUL] ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['louis_endearing alligator'],
                        inkwell: 3
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should enter play exerted', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.louisEndearingAlligator);
                context.player1.clickPrompt('Play Louis');

                // Should be able to select the opposing character for the Reckless ability
                expect(context.player1).toBeAbleToSelectExactly([context.basilPracticedDetective]);
                context.player1.clickCard(context.basilPracticedDetective);

                // Louis should be in play and exerted
                expect(context.louisEndearingAlligator).toBeInZone('character');
                expect(context.louisEndearingAlligator.exerted).toBe(true);
            });
        });

        describe('Louis Endearing Alligator [FRIENDLIER THAN HE LOOKS] ability when played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['louis_endearing alligator'],
                        inkwell: 3
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should target chosen opposing character when played and give Reckless on their next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.louisEndearingAlligator);
                context.player1.clickPrompt('Play Louis');

                // Should be able to select the opposing character
                expect(context.player1).toBeAbleToSelectExactly([context.basilPracticedDetective]);
                context.player1.clickCard(context.basilPracticedDetective);

                // Louis should be in play and exerted
                expect(context.louisEndearingAlligator).toBeInZone('character');
                expect(context.louisEndearingAlligator.exerted).toBe(true);

                // Before passing turn, Basil should not have Reckless
                expect(context.basilPracticedDetective.hasSomeKeyword('reckless')).toBe(false);

                // Pass to player 2's turn
                context.player1.passAction();

                // Basil should now have Reckless during player 2's turn
                expect(context.basilPracticedDetective.hasSomeKeyword('reckless')).toBe(true);
            });
        });

        describe('Louis Endearing Alligator with multiple opposing characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['louis_endearing alligator'],
                        inkwell: 3
                    },
                    player2: {
                        character: ['basil_practiced detective', 'elsa_snow queen']
                    }
                });
            });

            it('should allow targeting only one opposing character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.louisEndearingAlligator);
                context.player1.clickPrompt('Play Louis');

                // Should be able to select any opposing character
                expect(context.player1).toBeAbleToSelectExactly([context.basilPracticedDetective, context.elsaSnowQueen]);
                context.player1.clickCard(context.basilPracticedDetective);

                // Louis should be in play and exerted
                expect(context.louisEndearingAlligator).toBeInZone('character');
                expect(context.louisEndearingAlligator.exerted).toBe(true);

                // Pass to player 2's turn
                context.player1.passAction();

                // Only Basil should have Reckless
                expect(context.basilPracticedDetective.hasSomeKeyword('reckless')).toBe(true);
                expect(context.elsaSnowQueen.hasSomeKeyword('reckless')).toBe(false);
            });
        });
    });
});
