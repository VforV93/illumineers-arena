describe('Like a Bird in the Sky', function () {
    integration(function (contextRef) {
        describe('chosen character gains +1 lore and Evasive until start of next turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['like a bird in the sky'],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should give chosen character +1 lore and Evasive', function () {
                const { context } = contextRef;

                const elsaBaseQuestValue = context.elsaSnowQueen.getQuestValue();

                context.player1.clickCard(context.likeABirdInTheSky);
                context.player1.clickPrompt('Play Like a Bird in the Sky');

                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.hasSomeKeyword('evasive')).toBeTrue();
                expect(context.elsaSnowQueen.getQuestValue()).toBe(elsaBaseQuestValue + 1);
            });

            it('should remove Evasive and lore bonus at start of player1 next turn', function () {
                const { context } = contextRef;

                const elsaBaseQuestValue = context.elsaSnowQueen.getQuestValue();

                context.player1.clickCard(context.likeABirdInTheSky);
                context.player1.clickPrompt('Play Like a Bird in the Sky');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.hasSomeKeyword('evasive')).toBeTrue();
                expect(context.elsaSnowQueen.getQuestValue()).toBe(elsaBaseQuestValue + 1);

                context.player1.passAction();
                context.player2.passAction();

                // Start of player1's next turn — effects should expire
                expect(context.elsaSnowQueen.hasSomeKeyword('evasive')).toBeFalse();
                expect(context.elsaSnowQueen.getQuestValue()).toBe(elsaBaseQuestValue);
            });
        });

        describe('can target opponent characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['like a bird in the sky'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should be able to target opponent characters', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.likeABirdInTheSky);
                context.player1.clickPrompt('Play Like a Bird in the Sky');

                expect(context.player1).toBeAbleToSelectAllOf([context.docBoldKnight]);
                context.player1.clickCard(context.docBoldKnight);

                expect(context.docBoldKnight.hasSomeKeyword('evasive')).toBeTrue();
            });
        });
    });
});
