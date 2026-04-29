describe('Namaari Heir of Fang', function () {
    integration(function (contextRef) {
        describe('[TWO-WEAPON FIGHTING] During your turn, whenever this character deals damage to another character in a challenge, you may deal the same amount of damage to another chosen character', function () {
            describe('when Namaari challenges and deals damage', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['namaari_heir of fang', 'elsa_snow queen']
                        },
                        player2: {
                            character: [{ card: 'doc_bold knight', exerted: true }]
                        }
                    });
                });

                it('should trigger and deal the same damage to another chosen character', function () {
                    const { context } = contextRef;

                    // Namaari (S:2, W:3) challenges Doc (S:1, W:3)
                    context.player1.clickCard(context.namaariHeirOfFang);
                    context.player1.clickPrompt('Challenge');
                    context.player1.clickCard(context.docBoldKnight);

                    // Trigger: deal 2 damage to another character
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.docBoldKnight.damage).toBe(2);
                    expect(context.elsaSnowQueen.damage).toBe(2);
                    expect(context.namaariHeirOfFang.damage).toBe(1);
                });

                it('should allow passing the trigger', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.namaariHeirOfFang);
                    context.player1.clickPrompt('Challenge');
                    context.player1.clickCard(context.docBoldKnight);

                    context.player1.clickPrompt('Pass');

                    expect(context.docBoldKnight.damage).toBe(2);
                    expect(context.elsaSnowQueen.damage).toBe(0);
                });

                it('should not allow targeting the challenged character again', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.namaariHeirOfFang);
                    context.player1.clickPrompt('Challenge');
                    context.player1.clickCard(context.docBoldKnight);

                    expect(context.player1).not.toBeAbleToSelect(context.docBoldKnight);
                    expect(context.player1).toBeAbleToSelect(context.elsaSnowQueen);
                    expect(context.player1).toBeAbleToSelect(context.namaariHeirOfFang);

                    context.player1.clickCard(context.elsaSnowQueen);
                });
            });
        });
    });
});
