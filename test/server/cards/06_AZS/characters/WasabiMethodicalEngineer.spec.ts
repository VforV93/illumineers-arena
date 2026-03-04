describe('Wasabi - Methodical Engineer', function() {
    integration(function(contextRef) {
        describe('Wasabi [BLADES OF FURY] when played ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['wasabi_methodical engineer'],
                        inkwell: 4
                    },
                    player2: {
                        item: ['inkrunner']
                    }
                });
            });

            it('should allow banishing chosen item and its player gains 1 lore', function () {
                const { context } = contextRef;

                const wasabi = context.wasabiMethodicalEngineer;
                const inkrunner = context.inkrunner;
                const initialLore = context.player2.lore;

                context.player1.clickCard(wasabi);
                context.player1.clickPrompt('Play Wasabi');

                // Should be able to select items
                expect(context.player1).toBeAbleToSelectExactly([inkrunner]);
                context.player1.clickCard(inkrunner);

                // Item should be banished
                expect(inkrunner).toBeInZone('discard');
                expect(wasabi).toBeInZone('character');

                // Opponent should gain 1 lore
                expect(context.player2.lore).toBe(initialLore + 1);
            });

            it('should allow passing on the optional ability', function () {
                const { context } = contextRef;

                const wasabi = context.wasabiMethodicalEngineer;
                const inkrunner = context.inkrunner;
                const initialLore = context.player2.lore;

                context.player1.clickCard(wasabi);
                context.player1.clickPrompt('Play Wasabi');

                // Pass on selecting an item
                context.player1.clickPrompt('Choose nothing');

                // Item should still be in play
                expect(inkrunner).toBeInZone('item');
                expect(wasabi).toBeInZone('character');

                // Opponent should not gain lore
                expect(context.player2.lore).toBe(initialLore);
            });
        });

        describe('Wasabi [BLADES OF FURY] targeting own items', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['wasabi_methodical engineer'],
                        item: ['inkrunner'],
                        inkwell: 4
                    },
                    player2: {
                        item: ['beast\'s mirror']
                    }
                });
            });

            it('should allow banishing own item and gain 1 lore', function () {
                const { context } = contextRef;

                const wasabi = context.wasabiMethodicalEngineer;
                const inkrunner = context.inkrunner;
                const beastsMirror = context.beastsMirror;
                const initialLore = context.player1.lore;

                context.player1.clickCard(wasabi);
                context.player1.clickPrompt('Play Wasabi');

                // Should be able to select both own and opponent's items
                expect(context.player1).toBeAbleToSelectExactly([inkrunner, beastsMirror]);
                context.player1.clickCard(inkrunner);

                // Item should be banished
                expect(inkrunner).toBeInZone('discard');
                expect(wasabi).toBeInZone('character');

                // Player 1 should gain 1 lore (owner of the banished item)
                expect(context.player1.lore).toBe(initialLore + 1);

                // Player 2 should not gain lore
                expect(context.player2.lore).toBe(0);
            });

            it('should allow choosing between own and opponent items', function () {
                const { context } = contextRef;

                const wasabi = context.wasabiMethodicalEngineer;
                const inkrunner = context.inkrunner;
                const beastsMirror = context.beastsMirror;
                const initialPlayer2Lore = context.player2.lore;

                context.player1.clickCard(wasabi);
                context.player1.clickPrompt('Play Wasabi');

                // Should be able to select both own and opponent's items
                expect(context.player1).toBeAbleToSelectExactly([inkrunner, beastsMirror]);

                // Choose opponent's item
                context.player1.clickCard(beastsMirror);

                // Opponent's item should be banished
                expect(beastsMirror).toBeInZone('discard');
                expect(wasabi).toBeInZone('character');

                // Player 2 should gain 1 lore (owner of the banished item)
                expect(context.player2.lore).toBe(initialPlayer2Lore + 1);

                // Player 1's own item should still be in play
                expect(inkrunner).toBeInZone('item');
            });
        });

        describe('Wasabi [QUICK REFLEXES] ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['wasabi_methodical engineer']
                    }
                });
            });

            it('should have Evasive during player\'s turn', function () {
                const { context } = contextRef;

                const wasabi = context.wasabiMethodicalEngineer;

                // During player1's turn, Wasabi should have Evasive
                expect(wasabi.hasSomeKeyword('evasive')).toBe(true);
            });

            it('should not have Evasive during opponent\'s turn', function () {
                const { context } = contextRef;

                const wasabi = context.wasabiMethodicalEngineer;

                // Pass to opponent's turn
                context.player1.passAction();

                // During opponent's turn, Wasabi should not have Evasive
                expect(wasabi.hasSomeKeyword('evasive')).toBe(false);
            });
        });
    });
});
