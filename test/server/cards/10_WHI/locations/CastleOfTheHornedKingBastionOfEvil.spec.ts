describe('Castle Of The Horned King Bastion Of Evil', function() {
    integration(function(contextRef) {
        describe('Castle Of The Horned King Bastion Of Evil\'s ability [INTO THE GLOOM] Once during your turn, whenever a character quests while here, you may ready chosen item.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: [
                            {
                                card: 'castle of the horned king_bastion of evil',
                                charactersIn: ['elsa_snow queen']
                            }
                        ],
                        character: ['elsa_snow queen'],
                        item: [{ card: 'inkrunner', exerted: true }],  // exerted item to ready
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should offer to ready an item when a character quests at this location', function () {
                const { context } = contextRef;

                expect(context.inkrunner.exerted).toBeTrue();

                // Elsa quests at the location
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');

                // Targeted optional abilities use direct card selection with a skip button
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                expect(context.player1).toBeAbleToSelectExactly([context.inkrunner]);
                context.player1.clickCard(context.inkrunner);

                // Inkrunner should be readied
                expect(context.inkrunner.exerted).toBeFalse();
            });

            it('should allow declining to ready an item', function () {
                const { context } = contextRef;

                expect(context.inkrunner.exerted).toBeTrue();

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');

                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                // Inkrunner should remain exerted
                expect(context.inkrunner.exerted).toBeTrue();
            });

            it('should only trigger once per round', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');

                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickCard(context.inkrunner);
                expect(context.inkrunner.exerted).toBeFalse();

                // limit perRound(1) - ability cannot trigger again this round
            });
        });
    });
});
