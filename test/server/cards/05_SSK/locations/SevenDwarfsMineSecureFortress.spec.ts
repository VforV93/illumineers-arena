describe('Seven Dwarfs\' Mine - Secure Fortress', function () {
    integration(function (contextRef) {
        describe('[MOUNTAIN DEFENSE] During your turn, the first time you move a character here, you may deal 1 damage to chosen character. If the moved character is a Knight, deal 2 damage instead.', function () {
            describe('when moving a non-Knight character here', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            location: ['seven dwarfs\' mine_secure fortress'],
                            character: ['elsa_snow queen', 'flounder_voice of reason'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should trigger and deal 1 damage to chosen character', function () {
                    const { context } = contextRef;

                    // Move Elsa (non-Knight) to the mine
                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickPrompt('Move to Location');
                    context.player1.clickCard(context.sevenDwarfsMineSecureFortress);

                    // Trigger fires: deal 1 damage to chosen character
                    context.player1.clickCard(context.flounderVoiceOfReason);

                    expect(context.flounderVoiceOfReason.damage).toBe(1);
                });

                it('should allow passing the trigger with no damage', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickPrompt('Move to Location');
                    context.player1.clickCard(context.sevenDwarfsMineSecureFortress);

                    // Pass the trigger
                    context.player1.clickPrompt('Choose nothing');

                    expect(context.flounderVoiceOfReason.damage).toBe(0);
                });

                it('should not trigger again on the second move in the same round', function () {
                    const { context } = contextRef;

                    // First move triggers the ability
                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickPrompt('Move to Location');
                    context.player1.clickCard(context.sevenDwarfsMineSecureFortress);

                    context.player1.clickPrompt('Choose nothing');

                    // Second move should NOT trigger (perRound limit)
                    context.player1.clickCard(context.flounderVoiceOfReason);
                    context.player1.clickPrompt('Move to Location');
                    context.player1.clickCard(context.sevenDwarfsMineSecureFortress);

                    // Flounder should have 0 damage (no trigger fired)
                    expect(context.flounderVoiceOfReason.damage).toBe(0);
                });
            });

            describe('when moving a Knight character here', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            location: ['seven dwarfs\' mine_secure fortress'],
                            character: ['doc_bold knight', 'elsa_snow queen'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should deal 2 damage when a Knight is moved here', function () {
                    const { context } = contextRef;

                    // Move Doc (Knight) to the mine
                    context.player1.clickCard(context.docBoldKnight);
                    context.player1.clickPrompt('Move to Location');
                    context.player1.clickCard(context.sevenDwarfsMineSecureFortress);

                    // Trigger fires: deal 2 damage to chosen character (moved char is a Knight)
                    // Use Elsa (wp=3) so she survives 2 damage
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.damage).toBe(2);
                });
            });
        });
    });
});
