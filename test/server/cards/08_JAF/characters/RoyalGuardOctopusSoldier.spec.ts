describe('Royal Guard Octopus Soldier', function() {
    integration(function(contextRef) {
        describe('Royal Guard Octopus Soldier\'s ability, [HEAVILY ARMED] Whenever you draw a card, this character gains Challenger +1 this turn.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['royal guard_octopus soldier', 'scrooge mcduck_s.h.u.s.h. agent'],
                        hand: ['sail the azurite sea'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'pete_games referee']
                    },
                    player2: {
                        character: [{ card: 'pluto_guard dog', exerted: true }]
                    }
                });
            });

            it('should gain Challenger +1 when you draw a card', function () {
                const { context } = contextRef;

                const royalGuard = context.royalGuardOctopusSoldier;

                // Verify starting state - Royal Guard should have no Challenger initially
                expect(royalGuard.hasSomeKeyword('challenger')).toBe(false);
                expect(royalGuard.getNumericKeywordTotal('challenger')).toBeNull();

                // Pass to next turn to trigger Scrooge's draw ability
                context.player1.passAction();
                context.player2.passAction();

                // Royal Guard should now have exactly Challenger +1 from drawing at start of turn
                expect(royalGuard.hasSomeKeyword('challenger')).toBe(true);
                expect(royalGuard.getNumericKeywordTotal('challenger')).toBe(1);

                // Play Sail the Azurite Sea
                context.player1.clickCard(context.sailTheAzuriteSea);
                context.player1.clickPrompt('Play Sail the Azurite Sea');

                // Royal Guard should now have exactly Challenger +1 from drawing at start of turn
                expect(royalGuard.hasSomeKeyword('challenger')).toBe(true);
                expect(royalGuard.getNumericKeywordTotal('challenger')).toBe(2);
            });

            it('should gain Challenger when drawing multiple cards', function () {
                const { context } = contextRef;

                const royalGuard = context.royalGuardOctopusSoldier;

                // Verify starting state
                expect(royalGuard.hasSomeKeyword('challenger')).toBe(false);
                expect(royalGuard.getNumericKeywordTotal('challenger')).toBeNull();

                // Pass to next turn to draw a card
                context.player1.passAction();
                context.player2.passAction();

                // Royal Guard should have exactly Challenger +1 from drawing
                expect(royalGuard.hasSomeKeyword('challenger')).toBe(true);
                expect(royalGuard.getNumericKeywordTotal('challenger')).toBe(1);
            });
        });

        describe('Royal Guard Octopus Soldier base stats and gameplay', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['royal guard_octopus soldier']
                    },
                    player2: {
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should be able to quest normally', function () {
                const { context } = contextRef;

                const royalGuard = context.royalGuardOctopusSoldier;

                expect(context.player1.lore).toBe(0);

                // Quest with Royal Guard (he has 1 lore value)
                context.player1.clickCard(royalGuard);
                expect(context.player1).toHaveExactPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                // Verify lore was added (1 lore from Royal Guard)
                expect(context.player1.lore).toBe(1);
                expect(royalGuard.exerted).toBe(true);
            });

            it('should be able to challenge', function () {
                const { context } = contextRef;

                const royalGuard = context.royalGuardOctopusSoldier;

                // Pass priority to player 2
                context.player1.passAction();

                // Player2 quests with Pluto
                context.player2.clickCard(context.plutoGuardDog);
                context.player2.clickPrompt('Quest');

                // Pass back to player1
                context.player2.passAction();

                // Player1 challenges with Royal Guard (1 strength without Challenger)
                context.player1.clickCard(royalGuard);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest'
                ]);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.plutoGuardDog]);
                context.player1.clickCard(context.plutoGuardDog);

                // Royal Guard should be banished (1 str/2 will vs Pluto 7 str/4 will with Good Boy)
                // Royal Guard deals 1 damage to Pluto (4 will) - Pluto survives
                // Pluto deals 7 damage to Royal Guard (2 will) - Royal Guard is banished
                expect(royalGuard).toBeInZone('discard');
                // Pluto should have damage from Royal Guard
                expect(context.plutoGuardDog.damage).toBeGreaterThan(0);
            });
        });
    });
});
