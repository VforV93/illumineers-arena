describe('Timothy Q. Mouse Flight Instructor', function() {
    integration(function(contextRef) {
        describe('Timothy Q. Mouse Flight Instructor\'s ability, [LET\'S SHOW \'EM, DUMBO!] While you have a character with Evasive in play, this character gets +1<LORE>', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'dumbo_ninth wonder of the universe', damage: 1 }],
                        hand: ['timothy q. mouse_flight instructor', 'fire the cannons!']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should have +1 lore while a character with Evasive is in play', function () {
                const { context } = contextRef;

                expect(context.dumboNinthWonderOfTheUniverse.hasSomeKeyword('evasive')).toBeTrue();

                // Play Timothy Q. Mouse Flight Instructor
                context.player1.clickCard(context.timothyQMouseFlightInstructor);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Timothy Q. Mouse',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Timothy Q. Mouse');
                expect(context.timothyQMouseFlightInstructor).toBeInZone('character');

                // Timothy should get +1 lore because Dumbo (with Evasive) is in play
                expect(context.timothyQMouseFlightInstructor.getQuestValue()).toBe(2);  // Base 1 + 1 from ability

                // should lose +1 lore when all characters with Evasive leave play
                context.player1.clickCard(context.fireTheCannons);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Fire the Cannons!');

                context.player1.clickCard(context.dumboNinthWonderOfTheUniverse);
                expect(context.dumboNinthWonderOfTheUniverse).toBeInZone('discard');

                expect(context.timothyQMouseFlightInstructor.getQuestValue()).toBe(1);
            });
        });
    });
});
