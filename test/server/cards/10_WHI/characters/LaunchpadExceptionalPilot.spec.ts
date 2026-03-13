describe('Launchpad - Exceptional Pilot', function() {
    integration(function(contextRef) {
        describe('Launchpad [OFF THE MAP] When you play this character, you may banish chosen location.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['launchpad_exceptional pilot'],
                        inkwell: 6
                    },
                    player2: {
                        location: ['zootopia_police headquarters']
                    }
                });
            });

            it('should banish chosen location when played', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.launchpadExceptionalPilot);
                context.player1.clickPrompt('Play Launchpad');

                // Should be able to select the location
                expect(context.player1).toBeAbleToSelect(context.zootopiaPoliceHeadquarters);
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');

                context.player1.clickCard(context.zootopiaPoliceHeadquarters);

                expect(context.zootopiaPoliceHeadquarters).toBeInZone('discard');
            });

            it('should allow declining to banish a location', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.launchpadExceptionalPilot);
                context.player1.clickPrompt('Play Launchpad');

                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                // Location should remain in play
                expect(context.zootopiaPoliceHeadquarters).toBeInZone('location');
            });
        });

        describe('Launchpad [OFF THE MAP] - no locations in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['launchpad_exceptional pilot'],
                        inkwell: 6
                    },
                    player2: {}
                });
            });

            it('should play without a prompt when no locations are in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.launchpadExceptionalPilot);
                context.player1.clickPrompt('Play Launchpad');

                expect(context.launchpadExceptionalPilot).toBeInZone('character');
            });
        });
    });
});
