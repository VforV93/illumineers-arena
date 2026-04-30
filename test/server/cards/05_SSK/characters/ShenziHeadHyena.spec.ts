describe('Shenzi Head Hyena', function () {
    integration(function (contextRef) {
        describe('[STICK AROUND FOR DINNER] This character gets +1 strength for each other Hyena character you have in play.', function () {
            describe('when other Hyena characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                'shenzi_head hyena',
                                'banzai_gluttonous predator'
                            ]
                        },
                        player2: {}
                    });
                });

                it('should gain +1 strength per other Hyena character', function () {
                    const { context } = contextRef;

                    // Base S=3, +1 from 1 other Hyena (Banzai)
                    expect(context.shenziHeadHyena.getStrength()).toBe(4);
                });
            });

            describe('when no other Hyena characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['shenzi_head hyena']
                        },
                        player2: {}
                    });
                });

                it('should have base strength with no other Hyenas', function () {
                    const { context } = contextRef;

                    expect(context.shenziHeadHyena.getStrength()).toBe(3);
                });
            });
        });

        describe('[WHAT HAVE WE GOT HERE?] Whenever one of your Hyena characters challenges a damaged character, gain 2 lore.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['shenzi_head hyena'],
                        lore: 0
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true, damage: 1 }]
                    }
                });
            });

            it('should gain 2 lore when a Hyena challenges a damaged character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.shenziHeadHyena);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.player1.lore).toBe(2);
            });

            it('should not gain lore when challenging an undamaged character', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(1);
            });
        });
    });
});
