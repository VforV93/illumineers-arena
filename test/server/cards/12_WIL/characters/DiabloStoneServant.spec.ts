describe('Diablo Stone Servant', function () {
    integration(function (contextRef) {
        describe('[Cruel Intent] - gets +2S and +1L while a Villain is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['diablo_stone servant', 'pete_games referee'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should have +2 strength and +1 lore while a Villain is in play', function () {
                const { context } = contextRef;

                expect(context.diabloStoneServant.getStrength()).toBe(3);
                expect(context.diabloStoneServant.getQuestValue()).toBe(2);
            });
        });

        describe('[Cruel Intent] - base stats when no Villain is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['diablo_stone servant', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should have base stats when no Villain character is in play', function () {
                const { context } = contextRef;

                expect(context.diabloStoneServant.getStrength()).toBe(1);
                expect(context.diabloStoneServant.getQuestValue()).toBe(1);
            });
        });

        describe('[Villainous Bond] - Villain characters cannot be challenged while Diablo is exerted', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'diablo_stone servant', exerted: true }, { card: 'pete_games referee', exerted: true }],
                        inkwell: 5
                    },
                    player2: {
                        character: ['mr. incredible_super strong']
                    }
                });
            });

            it('should prevent Villain characters from being challenged while Diablo is exerted', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.mrIncredibleSuperStrong);
                context.player2.clickPrompt('Challenge');

                expect(context.player2).not.toBeAbleToSelect(context.peteGamesReferee);
            });
        });

        describe('[Villainous Bond] - Villain characters CAN be challenged when Diablo is ready', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['diablo_stone servant', { card: 'pete_games referee', exerted: true }],
                        inkwell: 5
                    },
                    player2: {
                        character: ['mr. incredible_super strong']
                    }
                });
            });

            it('should allow Villain characters to be challenged when Diablo is not exerted', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.mrIncredibleSuperStrong);
                context.player2.clickPrompt('Challenge');

                expect(context.player2).toBeAbleToSelect(context.peteGamesReferee);
            });
        });
    });
});
