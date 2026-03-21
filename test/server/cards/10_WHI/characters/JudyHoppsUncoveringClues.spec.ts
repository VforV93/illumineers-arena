describe('Judy Hopps - Uncovering Clues', function() {
    integration(function(contextRef) {
        describe('Judy Hopps [THOROUGH INVESTIGATION] when played ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['judy hopps_uncovering clues'],
                        deck: ['basil_undercover detective', 'elsa_snow queen', 'stitch_carefree surfer', 'captain hook_forceful duelist'],
                        inkwell: 4
                    }
                });
            });

            it('should reveal top 3 cards and allow taking a Detective into hand when played', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;

                context.player1.clickCard(context.judyHoppsUncoveringClues);
                context.player1.clickPrompt('Play Judy Hopps');

                expect(context.judyHoppsUncoveringClues).toBeInZone('character');

                // Should be prompted to select a card to reveal (or take nothing)
                expect(context.player1).toHaveEnabledPromptButton('Take nothing');
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.basilUndercoverDetective],
                    invalid: [context.elsaSnowQueen, context.stitchCarefreeSurfer]
                });

                // Select Basil (Detective) from the displayed cards
                context.player1.clickCardInDisplayCardPrompt(context.basilUndercoverDetective);
                context.player1.chooseCardOrder();

                // Basil should be in hand
                expect(context.basilUndercoverDetective).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandCount); // -1 for playing Judy, +1 for taking Basil
            });

            it('should allow passing on the optional ability', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;

                context.player1.clickCard(context.judyHoppsUncoveringClues);
                context.player1.clickPrompt('Play Judy Hopps');

                // Pass on the ability by clicking "Take nothing"
                expect(context.player1).toHaveEnabledPromptButton('Take nothing');
                context.player1.clickPrompt('Take nothing');

                // Hand count should only decrease by 1 (Judy played)
                expect(context.player1.hand.length).toBe(initialHandCount - 1);
            });
        });

        describe('Judy Hopps [THOROUGH INVESTIGATION] with no Detective in top 3', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['judy hopps_uncovering clues'],
                        deck: ['elsa_snow queen', 'stitch_carefree surfer', 'captain hook_forceful duelist'],
                        inkwell: 4
                    }
                });
            });

            it('should not find any Detective to reveal', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;

                context.player1.clickCard(context.judyHoppsUncoveringClues);
                context.player1.clickPrompt('Play Judy Hopps');

                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [],
                    invalid: [context.elsaSnowQueen, context.stitchCarefreeSurfer, context.captainHookForcefulDuelist]
                });

                // Should be prompted but with no valid Detectives to select
                expect(context.player1).toHaveEnabledPromptButton('Take nothing');
                context.player1.clickPrompt('Take nothing');

                // No Detective to select, ability should complete
                // Hand count should only decrease by 1 (Judy played)
                expect(context.player1.hand.length).toBe(initialHandCount - 1);
            });
        });

        describe('Judy Hopps [THOROUGH INVESTIGATION] with multiple Detectives in top 3', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['judy hopps_uncovering clues'],
                        deck: ['basil_undercover detective', 'basil_practiced detective', 'elsa_snow queen'],
                        inkwell: 4
                    }
                });
            });

            it('should allow choosing which Detective to take', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.judyHoppsUncoveringClues);
                context.player1.clickPrompt('Play Judy Hopps');

                // Should be able to select either Detective
                expect(context.player1).toHaveEnabledPromptButton('Take nothing');
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.basilUndercoverDetective, context.basilPracticedDetective],
                    invalid: [context.elsaSnowQueen]
                });
                context.player1.clickCardInDisplayCardPrompt(context.basilPracticedDetective);
                context.player1.chooseCardOrder();

                // Practiced Detective should be in hand
                expect(context.basilPracticedDetective).toBeInZone('hand');
            });
        });

        describe('Judy Hopps [THOROUGH INVESTIGATION] when questing', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['judy hopps_uncovering clues'],
                        deck: ['basil_undercover detective', 'elsa_snow queen', 'stitch_carefree surfer']
                    }
                });
            });

            it('should trigger when questing and allow taking a Detective', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;

                context.judyHoppsUncoveringClues.ready();
                context.player1.clickCard(context.judyHoppsUncoveringClues);
                context.player1.clickPrompt('Quest');

                // Should be prompted to select a card
                expect(context.player1).toHaveEnabledPromptButton('Take nothing');
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.basilUndercoverDetective],
                    invalid: [context.elsaSnowQueen, context.stitchCarefreeSurfer]
                });

                // Select Basil from the displayed cards
                context.player1.clickCardInDisplayCardPrompt(context.basilUndercoverDetective);
                context.player1.chooseCardOrder();

                // Basil should be in hand
                expect(context.basilUndercoverDetective).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandCount + 1);
            });

            it('should allow passing when questing', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;

                context.judyHoppsUncoveringClues.ready();
                context.player1.clickCard(context.judyHoppsUncoveringClues);
                context.player1.clickPrompt('Quest');

                // Pass on the ability by clicking "Take nothing"
                expect(context.player1).toHaveEnabledPromptButton('Take nothing');
                context.player1.clickPrompt('Take nothing');

                // Hand count should remain the same
                expect(context.player1.hand.length).toBe(initialHandCount);
            });
        });

        describe('Judy Hopps [THOROUGH INVESTIGATION] combined test', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['judy hopps_uncovering clues'],
                        deck: ['basil_undercover detective', 'basil_practiced detective', 'elsa_snow queen', 'stitch_carefree surfer'],
                        inkwell: 4
                    }
                });
            });

            it('should trigger both when played and when questing', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;

                // Play Judy and trigger ability
                context.player1.clickCard(context.judyHoppsUncoveringClues);
                context.player1.clickPrompt('Play Judy Hopps');

                // Select Basil from the revealed cards
                expect(context.player1).toHaveEnabledPromptButton('Take nothing');
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.basilUndercoverDetective, context.basilPracticedDetective],
                    invalid: [context.elsaSnowQueen]
                });
                context.player1.clickCardInDisplayCardPrompt(context.basilUndercoverDetective);
                context.player1.chooseCardOrder();

                expect(context.basilUndercoverDetective).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandCount); // -1 for Judy, +1 for Basil

                // Pass to next turn to ready Judy
                context.player1.passAction();
                context.player2.passAction();

                const handCountAfterDraw = context.player1.hand.length;

                // Quest with Judy
                context.player1.clickCard(context.judyHoppsUncoveringClues);
                context.player1.clickPrompt('Quest');

                // Select Practiced Detective from the revealed cards
                expect(context.player1).toHaveEnabledPromptButton('Take nothing');
                context.player1.clickCardInDisplayCardPrompt(context.basilPracticedDetective);

                // Should have gained another Detective
                expect(context.basilPracticedDetective).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(handCountAfterDraw + 1);
            });
        });
    });
});
