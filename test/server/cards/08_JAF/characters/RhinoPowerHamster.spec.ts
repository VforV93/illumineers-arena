describe('Rhino Power Hamster', function() {
    integration(function(contextRef) {
        describe('Rhino Power Hamster\'s ability, [EPIC BALL OF AWESOME] While this character has no damage, he gains Resist +2', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['rhino_power hamster'],
                        hand: ['fire the cannons!']
                    },
                    player2: {
                        character: ['basil_practiced detective', 'pete_games referee']
                    }
                });
            });

            it('should have Resist +2 while he has no damage', function () {
                const { context } = contextRef;

                expect(context.rhinoPowerHamster).toBeInZone('character');
                expect(context.rhinoPowerHamster.damage).toBe(0);
                expect(context.rhinoPowerHamster.hasSomeKeyword('resist')).toBeTrue();
                expect(context.rhinoPowerHamster.getNumericKeywordTotal('resist')).toBe(2);
            });

            it('should lose Resist +2 when he takes damage', function () {
                const { context } = contextRef;

                // Initially should have Resist +2
                expect(context.rhinoPowerHamster.damage).toBe(0);
                expect(context.rhinoPowerHamster.hasSomeKeyword('resist')).toBeTrue();
                expect(context.rhinoPowerHamster.getNumericKeywordTotal('resist')).toBe(2);

                // Player1 uses Fire the Cannons! to deal damage to Rhino
                context.player1.clickCard(context.rhinoPowerHamster);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                // Player 1 pass turn to player 2
                context.player1.passAction();

                context.player2.clickCard(context.peteGamesReferee);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Challenge');

                expect(context.player2).toBeAbleToSelectExactly([context.rhinoPowerHamster]);
                context.player2.clickCard(context.rhinoPowerHamster);

                // Let's check if damage was taken, 1
                expect(context.rhinoPowerHamster.damage).toBe(1);


                expect(context.rhinoPowerHamster.hasSomeKeyword('resist')).toBeFalse();
                expect(context.rhinoPowerHamster.getNumericKeywordTotal('resist')).toBeNull();
            });

            it('should resist damage while undamaged', function () {
                const { context } = contextRef;

                expect(context.rhinoPowerHamster.damage).toBe(0);
                expect(context.rhinoPowerHamster.hasSomeKeyword('resist')).toBeTrue();
                expect(context.rhinoPowerHamster.getNumericKeywordTotal('resist')).toBe(2);

                // Fire the Cannons deals 2 damage
                context.player1.clickCard(context.fireTheCannons);
                context.player1.clickPrompt('Play Fire the Cannons!');
                context.player1.clickCard(context.rhinoPowerHamster);

                // 2 damage reduced by 2 Resist = 0 damage taken
                expect(context.rhinoPowerHamster.damage).toBe(0);
                expect(context.rhinoPowerHamster.hasSomeKeyword('resist')).toBeTrue();
                expect(context.rhinoPowerHamster.getNumericKeywordTotal('resist')).toBe(2);
            });
        });

        describe('Rhino Power Hamster regain Resist +2 when damage is removed', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'rhino_power hamster', damage: 2 }],
                        hand: ['baymax_armored companion']
                    }
                });
            });

            it('should have Resist +2 while he has no damage', function () {
                const { context } = contextRef;

                expect(context.rhinoPowerHamster).toBeInZone('character');
                expect(context.rhinoPowerHamster.damage).toBe(2);
                expect(context.rhinoPowerHamster.hasSomeKeyword('resist')).toBeFalse();
                expect(context.rhinoPowerHamster.getNumericKeywordTotal('resist')).toBeNull();

                // Play Baymax to heal Rhino
                context.player1.clickCard(context.baymaxArmoredCompanion);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Baymax',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Baymax');
                expect(context.baymaxArmoredCompanion).toBeInZone('character');

                // Baymax's ability allows healing another character
                expect(context.player1).toBeAbleToSelectExactly([context.rhinoPowerHamster]);
                context.player1.clickCard(context.rhinoPowerHamster);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.rhinoPowerHamster, 2],
                ]));

                expect(context.rhinoPowerHamster.damage).toBe(0);
                expect(context.rhinoPowerHamster.hasSomeKeyword('resist')).toBeTrue();
                expect(context.rhinoPowerHamster.getNumericKeywordTotal('resist')).toBe(2);
            });
        });
    });
});
