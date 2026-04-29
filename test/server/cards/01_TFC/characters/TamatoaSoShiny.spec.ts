describe('Tamatoa So Shiny!', function () {
    integration(function (contextRef) {
        describe('[WHAT HAVE WE HERE?] When you play this character, you may return an item card from your discard to your hand', function () {
            describe('when there is an item in discard', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['tamatoa_so shiny!'],
                            discard: ['lantern'],
                            inkwell: 8
                        },
                        player2: {}
                    });
                });

                it('should return item from discard to hand when selected', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.tamatoaSoShiny);
                    context.player1.clickPrompt('Play Tamatoa');

                    context.player1.clickCard(context.lantern);

                    expect(context.lantern).toBeInZone('hand');
                    expect(context.tamatoaSoShiny).toBeInZone('character');
                });

                it('should allow passing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.tamatoaSoShiny);
                    context.player1.clickPrompt('Play Tamatoa');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.lantern).toBeInZone('discard');
                });
            });

            describe('when there is no item in discard', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['tamatoa_so shiny!'],
                            discard: ['elsa_snow queen'],
                            inkwell: 8
                        },
                        player2: {}
                    });
                });

                it('should not prompt when no item in discard', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.tamatoaSoShiny);
                    context.player1.clickPrompt('Play Tamatoa');

                    expect(context.tamatoaSoShiny).toBeInZone('character');
                    expect(context.elsaSnowQueen).toBeInZone('discard');
                });
            });
        });

        describe('[WHAT HAVE WE HERE?] Whenever this character quests, you may return an item card from your discard to your hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['tamatoa_so shiny!'],
                        discard: ['lantern']
                    },
                    player2: {}
                });
            });

            it('should return item from discard to hand after questing when selected', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.tamatoaSoShiny);
                context.player1.clickPrompt('Quest');

                context.player1.clickCard(context.lantern);

                expect(context.lantern).toBeInZone('hand');
            });

            it('should allow passing the quest ability', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.tamatoaSoShiny);
                context.player1.clickPrompt('Quest');

                context.player1.clickPrompt('Choose nothing');

                expect(context.lantern).toBeInZone('discard');
            });
        });

        describe('[GLAM] This character gets +1 strength for each item in play', function () {
            describe('when player has items in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['tamatoa_so shiny!'],
                            item: ['lantern']
                        },
                        player2: {}
                    });
                });

                it('should have +1 strength per item in play', function () {
                    const { context } = contextRef;

                    // Tamatoa base S:5, +1 for the 1 item in play = 6
                    expect(context.tamatoaSoShiny.getStrength()).toBe(6);
                });
            });

            describe('when player has no items in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['tamatoa_so shiny!']
                        },
                        player2: {}
                    });
                });

                it('should have base strength when no items in play', function () {
                    const { context } = contextRef;

                    // Tamatoa base S:5, no items = 5
                    expect(context.tamatoaSoShiny.getStrength()).toBe(5);
                });
            });
        });
    });
});
