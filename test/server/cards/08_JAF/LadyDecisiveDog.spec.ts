describe('Lady Decisive Dog', function() {
    integration(function(contextRef) {
        describe('Lady Decisive Dog\'s ability, [PACK OF HER OWN] Whenever you play a character, this character gets +1<STRENGTH> this turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['lady_decisive dog'],
                        hand: ['elsa_snow queen', 'basil_practiced detective']
                    },
                    player2: {
                        character: ['doc_bold knight'],
                        hand: ['pete_games referee']
                    }
                });
            });

            it('should give Lady +1 strength for the turn when player plays a character', function () {
                const { context } = contextRef;

                const initialStrength = context.ladyDecisiveDog.getStrength();

                // Play a character
                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Elsa',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Elsa');

                // Lady should have +1 strength for this turn
                expect(context.ladyDecisiveDog.getStrength()).toBe(initialStrength + 1);
            });

            it('should give Lady +1 strength multiple times in the same turn when multiple characters are played', function () {
                const { context } = contextRef;

                const initialStrength = context.ladyDecisiveDog.getStrength();

                // Play first character
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                // Lady should have +1 strength
                expect(context.ladyDecisiveDog.getStrength()).toBe(initialStrength + 1);

                // Play second character
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Play Basil');

                // Lady should have +2 strength (stacking for this turn)
                expect(context.ladyDecisiveDog.getStrength()).toBe(initialStrength + 2);
            });

            it('should reset the strength bonus at the start of next turn', function () {
                const { context } = contextRef;

                const initialStrength = context.ladyDecisiveDog.getStrength();

                // Play a character
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                // Lady should have +1 strength
                expect(context.ladyDecisiveDog.getStrength()).toBe(initialStrength + 1);

                // Pass to next turn
                context.player1.passAction();

                // At the start of player1's next turn, the bonus should be gone
                expect(context.ladyDecisiveDog.getStrength()).toBe(initialStrength);
            });

            it('should not trigger when opponent plays a character', function () {
                const { context } = contextRef;

                const initialStrength = context.ladyDecisiveDog.getStrength();

                // Pass to player2
                context.player1.passAction();

                // Player2 plays a character from hand
                context.player2.clickCard(context.peteGamesReferee);
                context.player2.clickPrompt('Play Pete');

                // Lady should not gain strength from opponent's character
                expect(context.ladyDecisiveDog.getStrength()).toBe(initialStrength);
            });
        });

        describe('Lady Decisive Dog\'s ability, [TAKE THE LEAD] constant ability that gives +2 lore when strength is 3 or more', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['lady_decisive dog'],
                        hand: ['elsa_snow queen', 'basil_practiced detective', 'lilo_escape artist']
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should give Lady +2 lore when her strength reaches 3 or more', function () {
                const { context } = contextRef;

                // Lady starts with 0 strength and 1 lore
                expect(context.ladyDecisiveDog.getStrength()).toBe(0);
                expect(context.ladyDecisiveDog.getQuestValue()).toBe(1);

                // Play first character - Lady gets +1 strength (now 1 strength, still 1 lore)
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');
                expect(context.ladyDecisiveDog.getStrength()).toBe(1);
                expect(context.ladyDecisiveDog.getQuestValue()).toBe(1);

                // Play second character - Lady gets +1 strength (now 2 strength, still 1 lore)
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Play Basil');
                expect(context.ladyDecisiveDog.getStrength()).toBe(2);
                expect(context.ladyDecisiveDog.getQuestValue()).toBe(1);

                // Play third character - Lady gets +1 strength (now 3 strength, should get +2 lore = 3 total)
                context.player1.clickCard(context.liloEscapeArtist);
                context.player1.clickPrompt('Play Lilo');

                expect(context.ladyDecisiveDog.getStrength()).toBe(3);
                expect(context.ladyDecisiveDog.getQuestValue()).toBe(3); // 1 base + 2 from ability
            });
        });

        describe('Lady Decisive Dog base stats and gameplay', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['lady_decisive dog']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should be able to quest normally', function () {
                const { context } = contextRef;

                expect(context.player1.lore).toBe(0);

                // Quest with Lady (she has 1 lore value)
                context.player1.clickCard(context.ladyDecisiveDog);
                expect(context.player1).toHaveExactPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                // Verify lore was added (1 lore from Lady)
                expect(context.player1.lore).toBe(1);
                expect(context.ladyDecisiveDog.exerted).toBe(true);
            });
        });
    });
});

