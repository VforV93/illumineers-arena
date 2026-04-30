describe('Kuzco Selfish Emperor', function () {
    integration(function (contextRef) {
        describe('[OUTPLACEMENT] When you play this character, you may put chosen item or location into its player\'s inkwell facedown and exerted.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['kuzco_selfish emperor'],
                        inkwell: 10
                    },
                    player2: {
                        item: ['plate armor']
                    }
                });
            });

            it('should put chosen item into its player\'s inkwell', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.kuzcoSelfishEmperor);
                context.player1.clickPrompt('Play Kuzco');

                context.player1.clickCard(context.plateArmor);

                expect(context.plateArmor).toBeInZone('inkwell');
                expect(context.plateArmor.exerted).toBe(true);
            });

            it('should allow choosing nothing', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.kuzcoSelfishEmperor);
                context.player1.clickPrompt('Play Kuzco');

                context.player1.clickPrompt('Choose nothing');

                expect(context.plateArmor).toBeInZone('item');
            });
        });

        describe('[BY INVITE ONLY] 4 — Your other characters gain Resist +1 until the start of your next turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'kuzco_selfish emperor',
                            'elsa_snow queen'
                        ],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should grant Resist +1 to other characters when activated', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.kuzcoSelfishEmperor);
                context.player1.clickPrompt('[BY INVITE ONLY] 4 <INK_COST> — Your other characters gain Resist +1 until the start of your next turn.');

                expect(context.elsaSnowQueen.hasSomeKeyword('resist')).toBe(true);
                expect(context.kuzcoSelfishEmperor.hasSomeKeyword('resist')).toBe(false);
            });
        });
    });
});
