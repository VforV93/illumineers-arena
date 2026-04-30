describe('Mirabel Madrigal Family Gatherer', function () {
    integration(function (contextRef) {
        describe('[NOT WITHOUT MY FAMILY] You can\'t play this character unless you have 5 or more characters in play.', function () {
            describe('when fewer than 5 characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['mirabel madrigal_family gatherer'],
                            character: [
                                'basil_practiced detective',
                                'elsa_snow queen',
                                'doc_bold knight',
                                'ariel_adventurous collector'
                            ],
                            inkwell: 10
                        }
                    });
                });

                it('should not show a Play option for Mirabel with fewer than 5 characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.mirabelMadrigalFamilyGatherer);
                    expect(context.player1).not.toHaveEnabledPromptButton('Play Mirabel Madrigal');
                    context.player1.clickPrompt('Cancel');
                });
            });

            describe('when 5 or more characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['mirabel madrigal_family gatherer'],
                            character: [
                                'basil_practiced detective',
                                'elsa_snow queen',
                                'doc_bold knight',
                                'ariel_adventurous collector',
                                'yzma_scary beyond all reason'
                            ],
                            inkwell: 10
                        }
                    });
                });

                it('should be playable with 5 or more characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.mirabelMadrigalFamilyGatherer);
                    context.player1.clickPrompt('Play Mirabel Madrigal');
                    expect(context.mirabelMadrigalFamilyGatherer).toBeInZone('character');
                });
            });
        });
    });
});
