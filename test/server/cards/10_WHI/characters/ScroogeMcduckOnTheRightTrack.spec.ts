describe('Scrooge McDuck - On The Right Track', function() {
    integration(function(contextRef) {
        describe('Scrooge McDuck [FABULOUS WEALTH] When you play this character, chosen character with a card under them gets +1 strength this turn.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['scrooge mcduck_on the right track'],
                        character: [
                            'zeus_missing his spark'
                        ],
                        deck: ['elsa_snow queen'],
                        inkwell: 8
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should give +1 strength to chosen character with a card under them this turn', function () {
                const { context } = contextRef;

                // First use Boost to put a card under Zeus
                context.player1.clickCard(context.zeusMissingHisSpark);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                expect(context.zeusMissingHisSpark.hasCardUnder()).toBeTrue();
                const zeusStrengthWithCardUnder = context.zeusMissingHisSpark.getStrength();

                // Play Scrooge
                context.player1.clickCard(context.scroogeMcduckOnTheRightTrack);
                context.player1.clickPrompt('Play Scrooge McDuck');

                // Only Zeus (who has a card under him) should be selectable
                expect(context.player1).toBeAbleToSelect(context.zeusMissingHisSpark);
                expect(context.player1).toBeAbleToSelectNoneOf([context.docBoldKnight]);
                context.player1.clickCard(context.zeusMissingHisSpark);

                // Zeus should have +1 strength this turn
                expect(context.zeusMissingHisSpark.getStrength()).toBe(zeusStrengthWithCardUnder + 1);

                // After the turn, the bonus should expire
                context.player1.passAction();
                context.player2.passAction();

                expect(context.zeusMissingHisSpark.getStrength()).toBe(zeusStrengthWithCardUnder);
            });

            it('should allow choosing nothing when no character has a card under them', function () {
                const { context } = contextRef;

                // Play Scrooge without anyone having a card under them
                context.player1.clickCard(context.scroogeMcduckOnTheRightTrack);
                context.player1.clickPrompt('Play Scrooge McDuck');

                // No valid targets means the effect simply does not create a selection prompt
                expect(context.scroogeMcduckOnTheRightTrack).toBeInZone('character');
                expect(context.zeusMissingHisSpark.hasCardUnder()).toBeFalse();
            });
        });
    });
});
