describe('Chip Retrieval Expert', function () {
    integration(function (contextRef) {
        describe('[There You Are!] - returns a character with 4+ willpower from discard to hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['chip_retrieval expert'],
                        discard: ['elsa_snow queen'],  // Elsa: W=3, should not be selectable
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not offer elsa (W=3) as a valid target since she has fewer than 4 willpower', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.chipRetrievalExpert);
                context.player1.clickPrompt('Play Chip');

                expect(context.chipRetrievalExpert).toBeInZone('character');

                // Elsa has W=3 — no valid 4+ W targets, ability auto-resolves with no prompt
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });

        describe('[There You Are!] - returns a character with exactly 4 willpower from discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['chip_retrieval expert'],
                        discard: ['dale_mischievous ranger'],  // Dale: W=4, should be selectable
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should return a character with 4 willpower from discard to hand', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.chipRetrievalExpert);
                context.player1.clickPrompt('Play Chip');

                expect(context.chipRetrievalExpert).toBeInZone('character');

                // Dale has W=4 — valid target
                expect(context.player1).toBeAbleToSelectAllOf([context.daleMischievousRanger]);
                context.player1.clickCard(context.daleMischievousRanger);

                expect(context.daleMischievousRanger).toBeInZone('hand');
                // hand: started with 0 (chip was only card), played chip, dale returned = 1
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1);
            });
        });

        describe('[There You Are!] - can choose no cards (optional return)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['chip_retrieval expert'],
                        discard: ['dale_mischievous ranger'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should allow declining to return any card', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.chipRetrievalExpert);
                context.player1.clickPrompt('Play Chip');

                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                expect(context.daleMischievousRanger).toBeInZone('discard');
            });
        });

        describe('[Friendly Assist] - Dale characters get +1 willpower', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'chip_retrieval expert',
                            'dale_mischievous ranger'
                        ],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should give Dale characters +1 willpower while Chip is in play', function () {
                const { context } = contextRef;

                // Dale Mischievous Ranger base W=4; gets +1 from Chip = 5
                expect(context.daleMischievousRanger.getWillpower()).toBe(5);
            });
        });

        describe('[Friendly Assist] - non-Dale characters are not affected', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'chip_retrieval expert',
                            'doc_bold knight'
                        ],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not give +1 willpower to characters that are not named Dale', function () {
                const { context } = contextRef;

                // Doc Bold Knight base W=3; no buff from Chip
                expect(context.docBoldKnight.getWillpower()).toBe(3);
            });
        });
    });
});
