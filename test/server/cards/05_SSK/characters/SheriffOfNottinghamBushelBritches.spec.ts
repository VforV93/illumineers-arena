describe('Sheriff Of Nottingham Bushel Britches', function () {
    integration(function (contextRef) {
        describe('[EVERY LITTLE BIT HELPS] For each item you have in play, you pay 1 less to play this character.', function () {
            describe('when no items are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['sheriff of nottingham_bushel britches'],
                            inkwell: 9
                        }
                    });
                });

                it('should be playable at full cost (9 ink) with no items in play', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.sheriffOfNottinghamBushelBritches);
                    context.player1.clickPrompt('Play Sheriff of Nottingham');

                    expect(context.sheriffOfNottinghamBushelBritches).toBeInZone('character');
                });
            });

            describe('when items are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['sheriff of nottingham_bushel britches'],
                            item: ['ruby chromicon', 'plate armor'],
                            inkwell: 7
                        }
                    });
                });

                it('should reduce cost by 1 per item (2 items = 2 less, 9-2=7 ink needed)', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.sheriffOfNottinghamBushelBritches);
                    context.player1.clickPrompt('Play Sheriff of Nottingham');

                    expect(context.sheriffOfNottinghamBushelBritches).toBeInZone('character');
                });
            });
        });

        describe('[Support] Whenever this character quests, you may add their Strength to another chosen character\'s Strength this turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['sheriff of nottingham_bushel britches']
                    }
                });
            });

            it('should have the Support keyword', function () {
                const { context } = contextRef;

                expect(context.sheriffOfNottinghamBushelBritches.hasSomeKeyword('support')).toBeTrue();
            });
        });
    });
});
