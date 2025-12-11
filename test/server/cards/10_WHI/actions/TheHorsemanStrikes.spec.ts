describe('The Horseman Strikes!', function() {
    integration(function(contextRef) {
        describe('The Horseman Strikes! ability, Draw a card. You may banish chosen character with Evasive.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['happy_lively knight'],
                        hand: ['the horseman strikes!'],
                        deck: ['basil_practiced detective', 'doc_bold knight']
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should draw a card then allow banishing a chosen Evasive character', function () {
                const { context } = contextRef;
                const startingHandSize = context.player1.hand.length;
                const startingDeckSize = context.player1.deck.length;

                const horseman = context['theHorsemanStrikes!'];
                expect(horseman).toBeDefined();

                context.player1.clickCard(horseman);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play The Horseman Strikes!',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play The Horseman Strikes!');

                expect(context.player1).toHaveExactPromptButtons([
                    'Draw a card',
                    'Banish chosen Evasive'
                ]);
                context.player1.clickPrompt('Draw a card');

                expect(context.player1).toHaveExactPromptButtons([
                    'Banish chosen Evasive'
                ]);
                context.player1.clickPrompt('Banish chosen Evasive');

                expect(context.player1).toBeAbleToSelectExactly([context.happyLivelyKnight]);
                context.player1.clickCard(context.happyLivelyKnight);

                expect(context.player1.hand.length).toBe(startingHandSize);
                expect(context.player1.deck.length).toBe(startingDeckSize - 1);
                expect(context.happyLivelyKnight).toBeInZone('discard');
                expect(horseman).toBeInZone('discard');
            });
        });

        describe('The Horseman Strikes! can target opposing evasive characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the horseman strikes!'],
                        deck: ['basil_practiced detective']
                    },
                    player2: {
                        character: ['genie_wish fulfilled']
                    }
                });
            });

            it('should banish an opposing evasive character', function () {
                const { context } = contextRef;
                const horseman = context['theHorsemanStrikes!'];
                expect(horseman).toBeDefined();

                context.player1.clickCard(horseman);
                context.player1.clickPrompt('Play The Horseman Strikes!');

                context.player1.clickPrompt('Draw a card');
                context.player1.clickPrompt('Banish chosen Evasive');

                const evasiveTarget = context.genieWishFulfilled;
                expect(evasiveTarget).toBeDefined();

                expect(context.player1).toBeAbleToSelectExactly([evasiveTarget]);
                context.player1.clickCard(evasiveTarget);

                expect(evasiveTarget).toBeInZone('discard');
                expect(horseman).toBeInZone('discard');
            });
        });

        describe('The Horseman Strikes! banish choice is optional', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the horseman strikes!'],
                        deck: ['basil_practiced detective']
                    },
                    player2: {
                        character: ['genie_wish fulfilled'] // has Evasive
                    }
                });
            });

            it('should allow skipping the banish even if a target exists', function () {
                const { context } = contextRef;
                const horseman = context['theHorsemanStrikes!'];
                expect(horseman).toBeDefined();

                context.player1.clickCard(horseman);
                context.player1.clickPrompt('Play The Horseman Strikes!');

                context.player1.clickPrompt('Draw a card');
                context.player1.clickPrompt('Banish chosen Evasive');

                const evasiveTarget = context.genieWishFulfilled;
                expect(evasiveTarget).toBeDefined();

                expect(context.player1).toBeAbleToSelectExactly([evasiveTarget]);
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');

                context.player1.clickPrompt('Choose nothing');

                expect(evasiveTarget).toBeInZone('character');
                expect(horseman).toBeInZone('discard');
            });
        });

        describe('The Horseman Strikes! with no evasive characters in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the horseman strikes!'],
                        deck: ['basil_practiced detective']
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should still resolve after drawing even if no banish targets exist', function () {
                const { context } = contextRef;
                const horseman = context['theHorsemanStrikes!'];
                expect(horseman).toBeDefined();

                context.player1.clickCard(horseman);
                context.player1.clickPrompt('Play The Horseman Strikes!');

                expect(context.player1).toHaveExactPromptButtons([
                    'Draw a card',
                    'Banish chosen Evasive'
                ]);

                context.player1.clickPrompt('Draw a card');
                expect(context.player1).not.toHavePrompt('Banish chosen Evasive');
            });
        });
    });
});
