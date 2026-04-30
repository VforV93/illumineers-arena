describe('Queen\'s Sensor Core', function () {
    integration(function (contextRef) {
        describe('[SYMBOL OF NOBILITY] At the start of your turn, if you have a Princess or Queen character in play, gain 1 lore.', function () {
            describe('when a Queen character is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['queen\'s sensor core'],
                            character: ['elsa_snow queen'],
                            lore: 0
                        },
                        player2: {}
                    });
                });

                it('should gain 1 lore at start of your turn when a Queen is in play', function () {
                    const { context } = contextRef;

                    context.player1.passAction();
                    context.player2.passAction();

                    expect(context.player1.lore).toBe(1);
                });
            });

            describe('when no Princess or Queen is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['queen\'s sensor core'],
                            character: ['flounder_voice of reason'],
                            lore: 0
                        },
                        player2: {}
                    });
                });

                it('should not gain lore when no Princess or Queen is in play', function () {
                    const { context } = contextRef;

                    context.player1.passAction();
                    context.player2.passAction();

                    expect(context.player1.lore).toBe(0);
                });
            });
        });

        describe('[ROYAL SEARCH] <EXERT>, 2 — Reveal top card of deck; if Princess or Queen, optionally put it into hand.', function () {
            describe('when a Princess or Queen is on top of the deck', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['queen\'s sensor core'],
                            deck: ['elsa_snow queen', 'flounder_voice of reason'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should put the Princess/Queen card into hand when triggered', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.queensSensorCore);
                    context.player1.clickPrompt('[ROYAL SEARCH] <EXERT>, 2 <INK_COST> — Reveal the top card of your deck. If it\'s a Princess or Queen character card, you may put it into your hand. Otherwise, put it on the top of your deck.');

                    context.player1.clickPrompt('Trigger');

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    expect(context.queensSensorCore.exerted).toBe(true);
                    expect(context.player1.exertedInkCount).toBe(2);
                });

                it('should allow passing on putting the card into hand', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.queensSensorCore);
                    context.player1.clickPrompt('[ROYAL SEARCH] <EXERT>, 2 <INK_COST> — Reveal the top card of your deck. If it\'s a Princess or Queen character card, you may put it into your hand. Otherwise, put it on the top of your deck.');

                    context.player1.clickPrompt('Pass');

                    expect(context.elsaSnowQueen).toBeInZone('deck');
                });
            });

            describe('when a non-Princess/Queen card is on top of the deck', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['queen\'s sensor core'],
                            deck: ['flounder_voice of reason', 'elsa_snow queen'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should put the non-Princess/Queen card back on top of the deck', function () {
                    const { context } = contextRef;

                    const deckSizeBefore = context.player1.deck.length;

                    context.player1.clickCard(context.queensSensorCore);
                    context.player1.clickPrompt('[ROYAL SEARCH] <EXERT>, 2 <INK_COST> — Reveal the top card of your deck. If it\'s a Princess or Queen character card, you may put it into your hand. Otherwise, put it on the top of your deck.');

                    expect(context.flounderVoiceOfReason).toBeInZone('deck');
                    expect(context.player1.deck.length).toBe(deckSizeBefore);
                    expect(context.queensSensorCore.exerted).toBe(true);
                });
            });
        });
    });
});
