describe('One Last Hope', function () {
    integration(function (contextRef) {
        describe('Hero character gains Resist +2 and can challenge ready characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['one last hope'],
                        // Elsa is a Hero character; dry and ready to challenge
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        // Doc is ready (not exerted) — normally cannot be challenged
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should grant Hero character Resist +2 and allow challenging ready characters', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.oneLastHope);
                context.player1.clickPrompt('Play One Last Hope');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.hasSomeKeyword('resist')).toBeTrue();

                // Elsa (Hero) can now challenge ready Doc
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Challenge');

                expect(context.player1).toBeAbleToSelectExactly([context.docBoldKnight]);
                context.player1.clickCard(context.docBoldKnight);

                // Elsa S:2 vs Doc W:3 → Doc survives (2<3); Doc S:1 vs Elsa W:3 with Resist+2 → 0 damage
                expect(context.elsaSnowQueen.damage).toBe(0);
                expect(context.docBoldKnight).toBeInZone('character');
            });
        });

        describe('Non-Hero character gains only Resist +2', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['one last hope'],
                        // Pete is a Villain (not Hero)
                        character: [{ card: 'pete_born to cheat', exerted: true }],
                        inkwell: 5
                    },
                    player2: {
                        // Yzma S:4 challenges Pete (exerted, W:3-2Resist=takes 2 damage)
                        character: ['yzma_scary beyond all reason']
                    }
                });
            });

            it('should grant non-Hero character Resist +2 without rush effect', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.oneLastHope);
                context.player1.clickPrompt('Play One Last Hope');
                context.player1.clickCard(context.peteBornToCheat);

                expect(context.peteBornToCheat.hasSomeKeyword('resist')).toBeTrue();

                // Pete has Resist +2; Yzma S:4 challenges Pete → Pete takes 4-2=2 damage; Pete W:3 > 2 → survives
                context.player1.passAction();

                context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.peteBornToCheat);

                expect(context.peteBornToCheat.damage).toBe(2);
                expect(context.peteBornToCheat).toBeInZone('character');
            });
        });
    });
});
