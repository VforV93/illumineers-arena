describe('Cinderella - Dream Come True', function() {
    integration(function(contextRef) {
        describe('Cinderella [WHATEVER YOU WISH FOR] ability when Princess played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['cinderella_dream come true'],
                        hand: ['aurora_holding court', 'elsa_snow queen', 'stitch_carefree surfer'],
                        inkwell: 3
                    }
                });
            });

            it('should trigger at end of turn after playing a Princess and allow inking a card to draw', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;
                const initialInkwellCount = context.player1.inkwell.length;

                // Play Aurora (Princess)
                context.player1.clickCard(context.auroraHoldingCourt);
                context.player1.clickPrompt('Play Aurora');

                expect(context.auroraHoldingCourt).toBeInZone('character');

                // Pass action - this triggers the end of turn ability
                context.player1.passAction();

                // Ability should trigger - should be able to select a card from hand to ink
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                expect(context.player1).toBeAbleToSelectExactly(context.player1.hand);
                const cardToInk = context.player1.hand[0];
                context.player1.clickCard(cardToInk);

                // Card should be in inkwell and a card should be drawn
                expect(cardToInk).toBeInZone('inkwell');
                expect(context.player1.inkwell.length).toBe(initialInkwellCount + 1);
                // Hand count: started with 3, played 1 (Aurora) = 2, inked 1 = 1, drew 1 = 2
                expect(context.player1.hand.length).toBe(initialHandCount - 1);
            });

            it('should allow passing on the optional ability', function () {
                const { context } = contextRef;

                const initialInkwellCount = context.player1.inkwell.length;

                // Play Aurora (Princess)
                context.player1.clickCard(context.auroraHoldingCourt);
                context.player1.clickPrompt('Play Aurora');

                // Pass action - this triggers the end of turn ability
                context.player1.passAction();

                // Pass on the ability
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                // Inkwell should remain unchanged
                expect(context.player1.inkwell.length).toBe(initialInkwellCount);
            });

            it('should not trigger when a non-Princess character is played', function () {
                const { context } = contextRef;

                // Play Elsa (Queen, not Princess)
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                expect(context.elsaSnowQueen).toBeInZone('character');

                // Pass to end turn
                context.player1.passAction();
                expect(context.player1).not.toHavePrompt('[WHATEVER YOU WISH FOR] At the end of your turn, if you played a Princess character this turn, you may put a card from your hand into your inkwell facedown to draw a card.');

                expect(context.player2).toBeActivePlayer();
            });
        });

        describe('Cinderella [WHATEVER YOU WISH FOR] with multiple Princess characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['cinderella_dream come true'],
                        hand: ['aurora_holding court', 'cinderella_gentle and kind', 'elsa_snow queen', 'stitch_carefree surfer'],
                        inkwell: 5
                    }
                });
            });

            it('should trigger when multiple Princess characters are played in same turn', function () {
                const { context } = contextRef;

                // Play Aurora (Princess)
                context.player1.clickCard(context.auroraHoldingCourt);
                context.player1.clickPrompt('Play Aurora');

                // Play Cinderella (Princess)
                context.player1.clickCard(context.cinderellaGentleAndKind);
                context.player1.clickPrompt('Play Cinderella');

                expect(context.auroraHoldingCourt).toBeInZone('character');
                expect(context.cinderellaGentleAndKind).toBeInZone('character');

                // Pass action - this triggers the end of turn ability
                context.player1.passAction();

                expect(context.player1).toHavePrompt('[WHATEVER YOU WISH FOR] At the end of your turn, if you played a Princess character this turn, you may put a card from your hand into your inkwell facedown to draw a card.');

                // Ability should still trigger (only once though)
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');

                // Should be able to select a card from hand to ink
                const cardToInk = context.player1.hand[0];
                context.player1.clickCard(cardToInk);

                expect(cardToInk).toBeInZone('inkwell');
            });
        });

        describe('Cinderella [WHATEVER YOU WISH FOR] across multiple turns', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['cinderella_dream come true'],
                        hand: ['aurora_holding court', 'cinderella_gentle and kind', 'elsa_snow queen', 'stitch_carefree surfer'],
                        inkwell: 5
                    }
                });
            });

            it('should trigger on each turn that a Princess is played', function () {
                const { context } = contextRef;

                const initialInkwellCount = context.player1.inkwell.length;

                // Turn 1: Play Aurora (Princess)
                context.player1.clickCard(context.auroraHoldingCourt);
                context.player1.clickPrompt('Play Aurora');

                context.player1.passAction();

                expect(context.player1).toHavePrompt('[WHATEVER YOU WISH FOR] At the end of your turn, if you played a Princess character this turn, you may put a card from your hand into your inkwell facedown to draw a card.');

                // Ability triggers on turn 1 - select a card to ink (not Cinderella, we want to play her next turn)
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                // After playing Aurora, hand is: [cinderella, elsa, stitch]. Ink Elsa instead of Cinderella
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.player1.inkwell.length).toBe(initialInkwellCount + 1);
                expect(context.elsaSnowQueen).toBeInZone('inkwell');

                // Complete the turn
                context.player2.passAction();

                // Turn 2: Play Cinderella (Princess)
                context.player1.clickCard(context.cinderellaGentleAndKind);
                context.player1.clickPrompt('Play Cinderella');

                context.player1.passAction();

                expect(context.player1).toHavePrompt('[WHATEVER YOU WISH FOR] At the end of your turn, if you played a Princess character this turn, you may put a card from your hand into your inkwell facedown to draw a card.');

                // Ability triggers on turn 2 - select a different card to ink (not Cinderella who's now in play)
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                const secondCardToInk = context.player1.hand[0];
                context.player1.clickCard(secondCardToInk);

                expect(context.player1.inkwell.length).toBe(initialInkwellCount + 2);
                expect(secondCardToInk).toBeInZone('inkwell');
            });

            it('should not trigger on turns where no Princess is played', function () {
                const { context } = contextRef;

                // Turn 1: Play Elsa (not a Princess - she's a Queen)
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                context.player1.passAction();

                expect(context.player1).not.toHavePrompt('[WHATEVER YOU WISH FOR] At the end of your turn, if you played a Princess character this turn, you may put a card from your hand into your inkwell facedown to draw a card.');

                // Should not trigger - no Princess was played this turn
                // Should go directly to player 2's turn without the ability prompt
                expect(context.player2).toHaveEnabledPromptButton('Pass');

                context.player2.passAction();

                // Turn 2: Play Aurora (Princess)
                context.player1.clickCard(context.auroraHoldingCourt);
                context.player1.clickPrompt('Play Aurora');

                context.player1.passAction();

                expect(context.player1).toHavePrompt('[WHATEVER YOU WISH FOR] At the end of your turn, if you played a Princess character this turn, you may put a card from your hand into your inkwell facedown to draw a card.');

                // Should trigger this time - there should be a Pass button and selectable cards
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                expect(context.player1).toBeAbleToSelectExactly(context.player1.hand);
            });
        });

        describe('Cinderella [WHATEVER YOU WISH FOR] edge cases', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['cinderella_dream come true'],
                        hand: ['aurora_holding court'],
                        inkwell: 3
                    }
                });
            });

            it('should handle having only one card in hand', function () {
                const { context } = contextRef;

                const initialInkwellCount = context.player1.inkwell.length;

                // Play Aurora (the only card)
                context.player1.clickCard(context.auroraHoldingCourt);
                context.player1.clickPrompt('Play Aurora');

                expect(context.player1.hand.length).toBe(0);

                // Pass action - this triggers the end of turn ability
                context.player1.passAction();

                expect(context.player1).not.toHavePrompt('[WHATEVER YOU WISH FOR] At the end of your turn, if you played a Princess character this turn, you may put a card from your hand into your inkwell facedown to draw a card.');

                // Complete the turn
                context.player2.passAction();

                // After draw phase, should have 1 card in hand
                expect(context.player1.hand.length).toBe(1);

                // Inkwell should be unchanged (ability was skipped)
                expect(context.player1.inkwell.length).toBe(initialInkwellCount);
            });
        });

        describe('Cinderella [WHATEVER YOU WISH FOR] should not trigger on opponent\'s turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['cinderella_dream come true']
                    },
                    player2: {
                        hand: ['aurora_holding court'],
                        inkwell: 3
                    }
                });
            });

            it('should not trigger when opponent plays a Princess', function () {
                const { context } = contextRef;

                // Player 1 passes
                context.player1.passAction();

                // Player 2 plays a Princess
                context.player2.clickCard(context.auroraHoldingCourt);
                context.player2.clickPrompt('Play Aurora');

                context.player2.passAction();

                // End of player 2's turn - ability should not trigger
                // Should go to player 1's turn
                expect(context.player1).toHaveEnabledPromptButton('Pass');
            });
        });

        describe('Cinderella [WHATEVER YOU WISH FOR] when Cinderella herself is played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['cinderella_dream come true', 'elsa_snow queen', 'stitch_carefree surfer'],
                        inkwell: 5
                    }
                });
            });

            it('should trigger the same turn Cinderella is played as she counts as a Princess played that turn', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;
                const initialInkwellCount = context.player1.inkwell.length;

                // Play Cinderella (Princess)
                context.player1.clickCard(context.cinderellaDreamComeTrue);
                context.player1.clickPrompt('Play Cinderella');

                expect(context.cinderellaDreamComeTrue).toBeInZone('character');

                // Pass action - this should trigger the ability since Cinderella herself is a Princess
                context.player1.passAction();

                // Ability should trigger because Cinderella (a Princess) was played this turn
                expect(context.player1).toHavePrompt('[WHATEVER YOU WISH FOR] At the end of your turn, if you played a Princess character this turn, you may put a card from your hand into your inkwell facedown to draw a card.');
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');

                // Select a card to ink
                expect(context.player1).toBeAbleToSelectExactly(context.player1.hand);
                const cardToInk = context.player1.hand[0];
                context.player1.clickCard(cardToInk);

                // Card should be in inkwell and a card should be drawn
                expect(cardToInk).toBeInZone('inkwell');
                expect(context.player1.inkwell.length).toBe(initialInkwellCount + 1);
                // Hand count: started with 3, played 1 (Cinderella) = 2, inked 1 = 1, drew 1 = 2
                expect(context.player1.hand.length).toBe(initialHandCount - 1);
            });
        });
    });
});
