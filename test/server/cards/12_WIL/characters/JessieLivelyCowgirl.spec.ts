describe('Jessie Lively Cowgirl', function() {
    integration(function(contextRef) {
        // =====================================================================
        // [Part of a Family]
        // =====================================================================
        describe('[Part of a Family] - draw when questing with 2+ other Toy characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jessie_lively cowgirl', 'woody_leader of the toys', 'lenny_toy binoculars'],
                        deck: ['basil_practiced detective', 'captain hook_forceful duelist'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should draw a card when 2+ other Toy characters are in play', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.jessieLivelyCowgirl);
                context.player1.clickPrompt('Quest');

                // Optional draw prompt: Trigger / Pass
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });
        });

        describe('[Part of a Family] - does not draw with fewer than 2 other Toy characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jessie_lively cowgirl', 'woody_leader of the toys'],
                        deck: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should not trigger when only 1 other Toy character is in play', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.jessieLivelyCowgirl);
                context.player1.clickPrompt('Quest');

                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });

        // =====================================================================
        // [Yodel-ay-hee-hoo!] — actual ink paid checks
        // =====================================================================
        describe('[Yodel-ay-hee-hoo!] - triggers when playing a 2-cost card', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jessie_lively cowgirl'],
                        // Use basil (cost 1, no when-played ability) to avoid competing triggers
                        hand: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should trigger and debuff an opposing character', function () {
                const { context } = contextRef;

                const elsaStrengthBefore = context.elsaSnowQueen.getStrength();

                // Play Basil (cost 1)
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Play Basil');

                // Yodel triggers — select opposing character
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.getStrength()).toBe(elsaStrengthBefore - 1);
            });
        });

        describe('[Yodel-ay-hee-hoo!] - does NOT trigger when playing a 3-cost card', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jessie_lively cowgirl'],
                        hand: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should not trigger when playing a 3-cost card', function () {
                const { context } = contextRef;

                const docStrengthBefore = context.docBoldKnight.getStrength();

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                expect(context.docBoldKnight.getStrength()).toBe(docStrengthBefore);
            });
        });

        describe('[Yodel-ay-hee-hoo!] - triggers when Lantern discounts a 3-cost to 2', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jessie_lively cowgirl'],
                        item: ['lantern'],
                        hand: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should trigger because actual ink paid is 2 after Lantern discount', function () {
                const { context } = contextRef;

                const docStrengthBefore = context.docBoldKnight.getStrength();

                // Activate Lantern
                context.player1.clickCard(context.lantern);
                context.player1.clickPrompt('[BIRTHDAY LIGHTS] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                // Play Elsa (printed 3, actual 2 with Lantern)
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                // Yodel triggers — actual cost was 2
                context.player1.clickCard(context.docBoldKnight);

                expect(context.docBoldKnight.getStrength()).toBe(docStrengthBefore - 1);
            });
        });

        describe('[Yodel-ay-hee-hoo!] - triggers with Grandmother Willow discount', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jessie_lively cowgirl', 'grandmother willow_ancient advisor'],
                        hand: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should trigger because Grandmother Willow reduces the cost to 2', function () {
                const { context } = contextRef;

                const docStrengthBefore = context.docBoldKnight.getStrength();

                // Play Elsa (printed 3, actual 2 with Grandmother Willow's -1)
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                // Yodel triggers — actual cost was 2
                context.player1.clickCard(context.docBoldKnight);

                expect(context.docBoldKnight.getStrength()).toBe(docStrengthBefore - 1);
            });
        });

        describe('[Yodel-ay-hee-hoo!] - does not trigger from opponent playing cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jessie_lively cowgirl'],
                        inkwell: 5
                    },
                    player2: {
                        hand: ['basil_practiced detective'],
                        character: ['doc_bold knight'],
                        inkwell: 5
                    }
                });
            });

            it('should not trigger when opponent plays a cheap card', function () {
                const { context } = contextRef;

                const docStrengthBefore = context.docBoldKnight.getStrength();

                context.player1.passAction();

                // Opponent plays Basil (cost 1)
                context.player2.clickCard(context.basilPracticedDetective);
                context.player2.clickPrompt('Play Basil');
                context.player2.passAction();

                expect(context.docBoldKnight.getStrength()).toBe(docStrengthBefore);
            });
        });
    });
});
