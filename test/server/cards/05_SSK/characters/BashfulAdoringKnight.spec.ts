describe('Bashful Adoring Knight', function () {
    integration(function (contextRef) {
        describe('[IMPRESS THE PRINCESS] While you have a character named Snow White in play, this character gains Bodyguard.', function () {
            describe('when Snow White is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['bashful_adoring knight', 'snow white_fair-hearted']
                        }
                    });
                });

                it('should gain Bodyguard while Snow White is in play', function () {
                    const { context } = contextRef;

                    expect(context.bashfulAdoringKnight.hasSomeKeyword('bodyguard')).toBe(true);
                });
            });

            describe('when Snow White is not in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['bashful_adoring knight']
                        }
                    });
                });

                it('should not have Bodyguard without Snow White in play', function () {
                    const { context } = contextRef;

                    expect(context.bashfulAdoringKnight.hasSomeKeyword('bodyguard')).toBe(false);
                });
            });
        });
    });
});
