describe('Sabotage', function () {
    integration(function (contextRef) {
        describe('banishes chosen item or location', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['sabotage'],
                        inkwell: 5
                    },
                    player2: {
                        location: ['pizza planet_spaceport']
                    }
                });
            });

            it('should banish the chosen location', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.sabotage);
                context.player1.clickPrompt('Play Sabotage');

                context.player1.clickCard(context.pizzaPlanetSpaceport);

                expect(context.pizzaPlanetSpaceport).toBeInZone('discard');
            });
        });

        describe('banishes all items or locations with the same name', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['sabotage'],
                        // player1 also has a Pizza Planet — same name as target
                        location: ['pizza planet_spaceport'],
                        inkwell: 5
                    },
                    player2: {
                        location: ['pizza planet_spaceport']
                    }
                });
            });

            it('should banish all same-named items or locations when the target is chosen', function () {
                const { context } = contextRef;

                const player1Pizza = context.player1.findCardByName('pizza planet_spaceport');
                const player2Pizza = context.player2.findCardByName('pizza planet_spaceport');

                context.player1.clickCard(context.sabotage);
                context.player1.clickPrompt('Play Sabotage');

                // Target player2's Pizza Planet — both get banished
                context.player1.clickCard(player2Pizza);

                expect(player1Pizza).toBeInZone('discard');
                expect(player2Pizza).toBeInZone('discard');
            });
        });

        describe('can target items', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['sabotage'],
                        inkwell: 5
                    },
                    player2: {
                        item: ['lantern']
                    }
                });
            });

            it('should also banish chosen items', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.sabotage);
                context.player1.clickPrompt('Play Sabotage');

                context.player1.clickCard(context.lantern);

                expect(context.lantern).toBeInZone('discard');
            });
        });
    });
});
