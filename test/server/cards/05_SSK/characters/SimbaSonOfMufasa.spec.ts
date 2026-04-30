describe('Simba Son of Mufasa', function () {
    integration(function (contextRef) {
        describe('[FEARSOME ROAR] When you play this character, you may banish chosen item or location.', function () {
            describe('when choosing to banish an item', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['simba_son of mufasa'],
                            inkwell: 10
                        },
                        player2: {
                            item: ['lantern']
                        }
                    });
                });

                it('should banish chosen item', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.simbaSonOfMufasa);
                    context.player1.clickPrompt('Play Simba');

                    context.player1.clickCard(context.lantern);

                    expect(context.lantern).toBeInZone('discard');
                    expect(context.simbaSonOfMufasa).toBeInZone('character');
                });
            });

            describe('when choosing nothing', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['simba_son of mufasa'],
                            inkwell: 10
                        },
                        player2: {
                            item: ['lantern']
                        }
                    });
                });

                it('should not banish when choosing nothing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.simbaSonOfMufasa);
                    context.player1.clickPrompt('Play Simba');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.lantern).toBeInZone('item');
                    expect(context.simbaSonOfMufasa).toBeInZone('character');
                });
            });
        });
    });
});
