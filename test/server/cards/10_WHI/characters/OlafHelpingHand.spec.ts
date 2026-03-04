describe('Olaf Helping Hand', function() {
    integration(function(contextRef) {
        describe('Olaf Helping Hand\'s ability, [SECOND CHANCE] When this character leaves play, you may return chosen character of yours to your hand.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['olaf_helping hand', 'elsa_snow queen'],
                        hand: []
                    },
                    player2: {
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should allow player to return chosen character to hand when Olaf leaves play by being banished', function () {
                const { context } = contextRef;

                const olaf = context.olafHelpingHand;
                const elsa = context.elsaSnowQueen;

                // Verify starting state
                expect(olaf).toBeInZone('character');
                expect(elsa).toBeInZone('character');
                expect(context.player1.hand.length).toBe(0);

                // Pass priority to player 2
                context.player1.passAction();

                // Player2 quests with Pluto
                context.player2.clickCard(context.plutoGuardDog);
                context.player2.clickPrompt('Quest');

                // Pass back to player1
                context.player2.passAction();

                // Quest with Olaf to exert him
                context.player1.clickCard(olaf);
                context.player1.clickPrompt('Quest');
                expect(olaf.exerted).toBe(true);

                // Pass the turn
                context.player1.passAction();

                // Player2 challenges Olaf with Pluto
                context.player2.clickCard(context.plutoGuardDog);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(olaf);

                // Olaf should be banished (1 willpower, Pluto has 3 strength)
                expect(olaf).toBeInZone('discard');

                // Ability should trigger - shows target selection immediately
                expect(context.player1).toHavePrompt('[SECOND CHANCE] When this character leaves play, you may return chosen character of yours to your hand.');
                expect(context.player1).toBeAbleToSelectExactly([elsa]);
                expect(context.player1).toHaveExactPromptButtons(['Choose nothing']);
                context.player1.clickCard(elsa);

                // Verify Elsa was returned to hand
                expect(elsa).toBeInZone('hand');
                // Hand should have Elsa (Olaf's ability returned her)
                expect(context.player1.hand.length).toBeGreaterThan(0);
                // Check specifically that Elsa is in hand
                const elsaInHand = context.player1.hand.find((card) => card === elsa);
                expect(elsaInHand).toBeDefined();
            });

            it('should allow player to decline the ability', function () {
                const { context } = contextRef;

                const olaf = context.olafHelpingHand;
                const elsa = context.elsaSnowQueen;

                // Verify starting state
                expect(olaf).toBeInZone('character');
                expect(elsa).toBeInZone('character');
                expect(context.player1.hand.length).toBe(0);

                // Pass priority to player 2
                context.player1.passAction();

                // Player2 quests with Pluto
                context.player2.clickCard(context.plutoGuardDog);
                context.player2.clickPrompt('Quest');

                // Pass back to player1
                context.player2.passAction();

                // Quest with Olaf to exert him
                context.player1.clickCard(olaf);
                context.player1.clickPrompt('Quest');

                // Pass the turn
                context.player1.passAction();

                // Player2 challenges Olaf
                context.player2.clickCard(context.plutoGuardDog);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(olaf);

                expect(olaf).toBeInZone('discard');

                // Decline the ability by clicking Pass
                expect(context.player1).toHavePrompt('[SECOND CHANCE] When this character leaves play, you may return chosen character of yours to your hand.');
                expect(context.player1).toHaveExactPromptButtons(['Choose nothing']);
                context.player1.clickPrompt('Choose nothing');

                // No character should be returned - Elsa should still be in play
                expect(elsa).toBeInZone('character');
                // Hand might have cards from other sources, but Elsa should not be in it
                const elsaInHand = context.player1.hand.find((card) => card === elsa);
                expect(elsaInHand).toBeUndefined();
            });
        });

        describe('Olaf Helping Hand base stats and gameplay', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['olaf_helping hand']
                    },
                    player2: {
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should be able to quest normally', function () {
                const { context } = contextRef;

                const olaf = context.olafHelpingHand;

                expect(context.player1.lore).toBe(0);

                // Quest with Olaf (he has 1 lore value)
                context.player1.clickCard(olaf);
                expect(context.player1).toHaveExactPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                // Verify lore was added (1 lore from Olaf)
                expect(context.player1.lore).toBe(1);
                expect(olaf.exerted).toBe(true);
            });

            it('should be able to challenge', function () {
                const { context } = contextRef;

                const olaf = context.olafHelpingHand;

                // Pass priority to player 2
                context.player1.passAction();

                // Player2's pluto quests
                context.player2.clickCard(context.plutoGuardDog);
                context.player2.clickPrompt('Quest');

                // Pass turn back to player1
                context.player2.passAction();

                // Player1 challenges with Olaf (2 strength)
                context.player1.clickCard(olaf);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest'
                ]);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.plutoGuardDog]);
                context.player1.clickCard(context.plutoGuardDog);

                // Olaf should be banished (Olaf has 2 str/1 will, Pluto has 3 str/4 will)
                // Olaf deals 2 damage to Pluto (4 will) - Pluto survives with 2 damage
                // Pluto deals 3 damage to Olaf (1 will) - Olaf is banished
                expect(olaf).toBeInZone('discard');
                expect(context.plutoGuardDog.damage).toBe(2);
            });
        });
    });
});
