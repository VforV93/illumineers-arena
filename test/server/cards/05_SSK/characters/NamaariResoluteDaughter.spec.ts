describe('Namaari Resolute Daughter', function () {
    integration(function (contextRef) {
        describe('[I DON\'T HAVE ANY OTHER CHOICE] For each opposing character banished in a challenge this turn, you pay 2 less to play this character.', function () {
            describe('when no opposing characters have been banished this turn', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['namaari_resolute daughter'],
                            inkwell: 9
                        }
                    });
                });

                it('should be playable at full cost (9 ink) when no opposing characters were banished', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.namaariResoluteDaughter);
                    context.player1.clickPrompt('Play Namaari');

                    expect(context.namaariResoluteDaughter).toBeInZone('character');
                });
            });

            describe('when opposing characters were banished in a challenge this turn', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['namaari_resolute daughter'],
                            character: ['doc_bold knight'],
                            inkwell: 7
                        },
                        player2: {
                            character: [{ card: 'grumpy_skeptical knight', exerted: true }]
                        }
                    });
                });

                it('should reduce cost by 2 per banished opposing character (1 banish = 2 less, 9-2=7 ink needed)', function () {
                    const { context } = contextRef;

                    // Doc (S=3) challenges Grumpy (W=1) → Grumpy banished (3 >= 1)
                    context.player1.clickCard(context.docBoldKnight);
                    context.player1.clickPrompt('Challenge');
                    context.player1.clickCard(context.grumpySkepticalKnight);

                    expect(context.grumpySkepticalKnight).toBeInZone('discard');

                    context.player1.clickCard(context.namaariResoluteDaughter);
                    context.player1.clickPrompt('Play Namaari');

                    expect(context.namaariResoluteDaughter).toBeInZone('character');
                });
            });
        });

        describe('[Resist +3] Damage dealt to this character is reduced by 3.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'namaari_resolute daughter', exerted: true }]
                    },
                    player2: {
                        character: ['yzma_scary beyond all reason']
                    }
                });
            });

            it('should reduce incoming damage by 3', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // Yzma S=4 challenges Namaari W=5. Without Resist: 4 damage.
                // With Resist +3: 4-3=1 damage → Namaari survives (1 < 5)
                context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.namaariResoluteDaughter);

                expect(context.namaariResoluteDaughter).toBeInZone('character');
                expect(context.namaariResoluteDaughter.damage).toBe(1);
            });
        });
    });
});
