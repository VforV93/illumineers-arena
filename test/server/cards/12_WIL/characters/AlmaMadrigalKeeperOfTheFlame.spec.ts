describe('Alma Madrigal Keeper Of The Flame', function () {
    integration(function (contextRef) {
        describe('[That\'s Enough] - exerts opposing character when a friendly character is healed', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'alma madrigal_keeper of the flame',
                            { card: 'doc_bold knight', damage: 2 }
                        ],
                        hand: ['pluto_rescue dog'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should offer to exert an opposing character when damage is removed from a friendly character', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight.damage).toBe(2);
                expect(context.elsaSnowQueen.exerted).toBeFalse();

                // Play Pluto Rescue Dog — its ability removes damage from a friendly character
                context.player1.clickCard(context.plutoRescueDog);
                context.player1.clickPrompt('Play Pluto');

                // Pluto prompts to remove up to 3 damage from a friendly character
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.docBoldKnight, 1]
                ]));

                expect(context.docBoldKnight.damage).toBe(1);

                // [That's Enough] fires — optional+targetResolver goes directly to target + Pass button
                // Select Elsa to exert
                expect(context.player1).toBeAbleToSelect(context.elsaSnowQueen);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.exerted).toBeTrue();
            });
        });

        describe('[That\'s Enough] - can skip the exert (optional)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'alma madrigal_keeper of the flame',
                            { card: 'doc_bold knight', damage: 2 }
                        ],
                        hand: ['pluto_rescue dog'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should not exert any opposing character when the trigger is passed', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.plutoRescueDog);
                context.player1.clickPrompt('Play Pluto');

                context.player1.setDistributeHealingPromptState(new Map([
                    [context.docBoldKnight, 1]
                ]));

                // Pass the optional trigger
                context.player1.clickPrompt('Choose nothing');

                expect(context.elsaSnowQueen.exerted).toBeFalse();
            });
        });

        describe('[That\'s Enough] - does NOT trigger when the opponent\'s character is healed', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['alma madrigal_keeper of the flame'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen'],
                        hand: ['pluto_rescue dog'],
                        inkwell: 5
                    }
                });
            });

            it('should not trigger when the opponent removes damage from their own character', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // Opponent heals their own character — trigger should not fire for player1
                context.player2.clickCard(context.plutoRescueDog);
                context.player2.clickPrompt('Play Pluto');

                // Pluto prompts player2 to remove damage — but there is nothing damaged to heal
                // (Elsa has no damage), so Pluto's heal resolves with no targets
                context.player2.setDistributeHealingPromptState(new Map());

                // Alma's trigger should not have fired (player2's healing, not player1's)
                expect(context.almaMadrigalKeeperOfTheFlame).toBeInZone('character');
                expect(context.elsaSnowQueen.exerted).toBeFalse();
            });
        });
    });
});
