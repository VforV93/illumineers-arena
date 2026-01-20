describe('Kuzco Wanted Llama', function() {
    integration(function(contextRef) {
        describe('Kuzco Wanted Llama\'s ability, when this character is banished, you may draw a card', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'kuzco_wanted llama', exerted: true }],
                        deck: ['doc_bold knight']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should allow drawing a card when Kuzco is banished', function () {
                const { context } = contextRef;

                expect(context.player1.hand.length).toBe(0);

                context.player1.passAction();

                context.player2.clickCard(context.basilPracticedDetective);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Challenge');
                expect(context.player2).toBeAbleToSelectExactly([context.kuzcoWantedLlama]);
                context.player2.clickCard(context.kuzcoWantedLlama);

                expect(context.kuzcoWantedLlama).toBeInZone('discard');

                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(1);
            });
        });

        describe('when Kuzco challenges an opposing character and is banished', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['kuzco_wanted llama'],
                        deck: ['doc_bold knight']
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should allow drawing a card', function () {
                const { context } = contextRef;

                expect(context.player1.hand.length).toBe(0);

                context.player1.clickCard(context.kuzcoWantedLlama);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.kuzcoWantedLlama).toBeInZone('discard');
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(1);
            });
        });

        describe('when Kuzco is banished by an action', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['kuzco_wanted llama'],
                        deck: ['doc_bold knight']
                    },
                    player2: {
                        hand: ['smash']
                    }
                });
            });

            it('should allow drawing a card', function () {
                const { context } = contextRef;

                expect(context.player1.hand.length).toBe(0);

                context.player1.passAction();

                context.player2.clickCard(context.smash);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Play Smash',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Play Smash');
                expect(context.player2).toBeAbleToSelectExactly([context.kuzcoWantedLlama]);
                context.player2.clickCard(context.kuzcoWantedLlama);

                expect(context.kuzcoWantedLlama).toBeInZone('discard');
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(1);
            });
        });

        describe('when Kuzco is banished by a song', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['kuzco_wanted llama'],
                        deck: ['doc_bold knight']
                    },
                    player2: {
                        hand: ['strength of a raging fire'],
                        character: ['basil_practiced detective', 'doc_bold knight']
                    }
                });
            });

            it('should allow drawing a card', function () {
                const { context } = contextRef;

                expect(context.player1.hand.length).toBe(0);

                context.player1.passAction();

                context.player2.clickCard(context.strengthOfARagingFire);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Play Strength of a Raging Fire',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Play Strength of a Raging Fire');
                context.player2.clickCard(context.kuzcoWantedLlama);

                expect(context.kuzcoWantedLlama).toBeInZone('discard');
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(1);
            });
        });

        describe('when Kuzco is returned to hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['kuzco_wanted llama'],
                        deck: ['doc_bold knight']
                    },
                    player2: {
                        hand: ['mother knows best']
                    }
                });
            });

            it('should not trigger the draw ability', function () {
                const { context } = contextRef;

                expect(context.player1.hand.length).toBe(0);

                context.player1.passAction();

                context.player2.clickCard(context.motherKnowsBest);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Play Mother Knows Best',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Play Mother Knows Best');
                expect(context.player2).toBeAbleToSelectExactly([context.kuzcoWantedLlama]);
                context.player2.clickCard(context.kuzcoWantedLlama);

                expect(context.kuzcoWantedLlama).toBeInZone('hand');
                expect(context.player1).not.toHavePrompt('Trigger');
                expect(context.player1.hand.length).toBe(1);
            });
        });
    });
});
