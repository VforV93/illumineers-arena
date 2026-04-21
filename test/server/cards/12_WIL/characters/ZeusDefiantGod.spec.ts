describe('Zeus Defiant God', function () {
    integration(function (contextRef) {
        describe('[Immortal Wound] - enters play with 4 damage', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['zeus_defiant god'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should enter play with 4 damage on it', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.zeusDefiantGod);
                context.player1.clickPrompt('Play Zeus');

                expect(context.zeusDefiantGod).toBeInZone('character');
                expect(context.zeusDefiantGod.damage).toBe(4);
            });
        });

        describe('[Immortal Wound] - survives entry (W=5, enters with 4 damage)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['zeus_defiant god'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not be banished since 4 damage < 5 willpower', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.zeusDefiantGod);
                context.player1.clickPrompt('Play Zeus');

                expect(context.zeusDefiantGod).toBeInZone('character');
                expect(context.zeusDefiantGod.damage).toBe(4);
            });
        });

        describe('[Immortal Wound] - banished when dealt 1 more damage (5 total >= W=5)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Zeus starts exerted with 4 damage (simulating post-play state with Immortal Wound)
                        character: [{ card: 'zeus_defiant god', exerted: true, damage: 4 }],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should be banished when dealt 1 more damage (4+1=5 >= W=5)', function () {
                const { context } = contextRef;

                expect(context.zeusDefiantGod.damage).toBe(4);

                // Player1 passes; player2 challenges the exerted Zeus with doc (S=1)
                // Zeus takes 1 more damage (total 5 >= W=5) → banished
                context.player1.passAction();

                context.player2.clickCard(context.docBoldKnight);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.zeusDefiantGod);

                expect(context.zeusDefiantGod).toBeInZone('discard');
            });
        });
    });
});
