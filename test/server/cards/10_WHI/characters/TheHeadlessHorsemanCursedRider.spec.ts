describe('The Headless Horseman Cursed Rider', function() {
    integration(function(contextRef) {
        describe('The Headless Horseman Cursed Rider\'s ability [WITCHING HOUR] When you play this character, each player draws 3 cards then discards 3 cards at random, then deal 2 damage per action card discarded to chosen opposing character.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the headless horseman_cursed rider'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'stitch_carefree surfer', 'basil_practiced detective', 'pete_games referee'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['captain hook_forceful duelist'],
                        deck: ['fire the cannons!', 'strength of a raging fire', 'be prepared', 'elsa_spirit of winter', 'ariel_adventurous collector'],
                        hand: []
                    }
                });
            });

            it('should draw 3 and discard 3 for each player, then select a target for damage', function () {
                const { context } = contextRef;

                const p1DeckSizeBefore = context.player1.deck.length;
                const p2DeckSizeBefore = context.player2.deck.length;
                const p1HandSizeBefore = context.player1.hand.length;

                context.player1.clickCard(context.theHeadlessHorsemanCursedRider);
                context.player1.clickPrompt('Play The Headless Horseman');

                // Each player discards 3 at random (already done automatically via random discard)
                // Then player 1 selects a target for 2 damage per action card discarded

                // After draws and discards, should prompt to select a target
                expect(context.player1).toBeAbleToSelect(context.captainHookForcefulDuelist);
                context.player1.clickCard(context.captainHookForcefulDuelist);

                // Player 2 drew and discarded three action cards, so Hook takes 6 damage and is banished
                expect(context.captainHookForcefulDuelist).toBeInZone('discard');
                expect(context.theHeadlessHorsemanCursedRider).toBeInZone('character');
            });
        });
    });
});
