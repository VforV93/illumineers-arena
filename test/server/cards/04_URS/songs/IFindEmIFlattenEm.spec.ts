describe('I Find \'Em, I Flatten \'Em', function () {
    integration(function (contextRef) {
        describe('Banish all items', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['i find \'em, i flatten \'em'],
                        item: ['the lamp'],
                        inkwell: 5
                    },
                    player2: {
                        item: ['ice block']
                    }
                });
            });

            it('should banish all items from both players', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.iFindEmIFlattenEm);
                context.player1.clickPrompt('Play I Find \'Em, I Flatten \'Em');

                expect(context.theLamp).toBeInZone('discard');
                expect(context.iceBlock).toBeInZone('discard');
            });
        });

        describe('when only opponent has items', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['i find \'em, i flatten \'em'],
                        inkwell: 5
                    },
                    player2: {
                        item: ['ice block'],
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should banish opponent items but not characters', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.iFindEmIFlattenEm);
                context.player1.clickPrompt('Play I Find \'Em, I Flatten \'Em');

                expect(context.iceBlock).toBeInZone('discard');
                expect(context.elsaSnowQueen).toBeInZone('character');
            });
        });
    });
});
