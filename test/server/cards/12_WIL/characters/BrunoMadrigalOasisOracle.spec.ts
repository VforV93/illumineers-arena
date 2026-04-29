describe('Bruno Madrigal Oasis Oracle', function () {
    integration(function (contextRef) {
        describe('[You\'ll Be Okay] - removes all damage from chosen character when questing', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'bruno madrigal_oasis oracle',
                            { card: 'elsa_snow queen', damage: 2 }
                        ],
                        inkwell: 10
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should remove all damage from the chosen character when Bruno quests', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(2);

                context.player1.clickCard(context.brunoMadrigalOasisOracle);
                context.player1.clickPrompt('Quest');

                // [You'll Be Okay] fires directly with a target selector (not a Trigger/Pass prompt)
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.damage).toBe(0);
            });

            it('should pass the optional healing without effect', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.brunoMadrigalOasisOracle);
                context.player1.clickPrompt('Quest');

                context.player1.clickPrompt('Choose nothing');

                expect(context.elsaSnowQueen.damage).toBe(2);
            });
        });

        describe('[Find That Vision] - looks at top 2 cards when removing damage from own char', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'bruno madrigal_oasis oracle',
                            { card: 'elsa_snow queen', damage: 1 }
                        ],
                        hand: ['pluto_rescue dog'],
                        deck: ['doc_bold knight', 'pete_games referee', 'stitch_rock star'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should trigger Find That Vision when healing own character', function () {
                const { context } = contextRef;

                const handSizeBefore = context.player1.hand.length;

                context.player1.clickCard(context.plutoRescueDog);
                context.player1.clickPrompt('Play Pluto');

                context.player1.setDistributeHealingPromptState(new Map([
                    [context.elsaSnowQueen, 1]
                ]));

                // Find That Vision is optional — must trigger it first
                context.player1.clickPrompt('Trigger');

                // Bruno shows top 2 cards; player picks 1 to keep in hand
                context.player1.clickCardInDisplayCardPrompt(context.docBoldKnight);

                // 1 card added to hand
                expect(context.player1.hand.length).toBe(handSizeBefore - 1 + 1); // -1 Pluto played, +1 from deckSearch
            });
        });
    });
});
