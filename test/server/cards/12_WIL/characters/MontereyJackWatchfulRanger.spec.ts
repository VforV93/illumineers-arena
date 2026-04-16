describe('Monterey Jack Watchful Ranger', function () {
    integration(function (contextRef) {
        describe('[Bird\'s-Eye View] - puts a character from top of deck into hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['monterey jack_watchful ranger'],
                        deck: ['elsa_snow queen', 'basil_practiced detective'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should put the top character card into hand when selected', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.montereyJackWatchfulRanger);
                context.player1.clickPrompt('Play Monterey Jack');

                // Bird's-Eye View: optional Trigger/Pass
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Elsa (character) shown in the deck search display — select it to put in hand
                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('hand');
                // Monterey Jack was played, Elsa drawn: net hand = initialHandSize - 1 + 1 = initialHandSize
                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });

        describe('[Bird\'s-Eye View] - puts top character on bottom of deck when not selected', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['monterey jack_watchful ranger'],
                        deck: ['elsa_snow queen', 'basil_practiced detective'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should put the character on the bottom of the deck when Done is clicked', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.montereyJackWatchfulRanger);
                context.player1.clickPrompt('Play Monterey Jack');

                context.player1.clickPrompt('Trigger');

                // Click Done without selecting — Elsa goes to bottom of deck
                context.player1.clickPrompt('Take nothing');

                expect(context.elsaSnowQueen).toBeInZone('deck');
                expect(context.player1.deck.length).toBe(initialDeckSize);
            });
        });

        describe('[Bird\'s-Eye View] - puts non-character top card on bottom of deck', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['monterey jack_watchful ranger'],
                        deck: ['lantern', 'elsa_snow queen'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should put non-character on bottom of deck automatically', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.montereyJackWatchfulRanger);
                context.player1.clickPrompt('Play Monterey Jack');

                context.player1.clickPrompt('Trigger');

                // Lantern (item) doesn't meet cardCondition, no selection — auto-resolves
                // Lantern goes to bottom of deck
                expect(context.lantern).toBeInZone('deck');
                expect(context.player1.deck.length).toBe(initialDeckSize);
            });
        });

        describe('[Bird\'s-Eye View] - passing leaves deck unchanged', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['monterey jack_watchful ranger'],
                        deck: ['elsa_snow queen'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should not change the deck when the ability is passed', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.montereyJackWatchfulRanger);
                context.player1.clickPrompt('Play Monterey Jack');

                context.player1.clickPrompt('Pass');

                expect(context.player1.deck.length).toBe(initialDeckSize);
                expect(context.elsaSnowQueen).toBeInZone('deck');
            });
        });
    });
});
