describe('Pride Lands - Jungle Oasis', function () {
    integration(function (contextRef) {
        describe('[OUR HUMBLE HOME] Banish this location to play a character from your discard for free.', function () {
            describe('when 3 or more characters are at this location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            location: [{
                                card: 'pride lands_jungle oasis',
                                charactersIn: ['elsa_snow queen', 'flounder_voice of reason', 'doc_bold knight']
                            }],
                            character: ['elsa_snow queen', 'flounder_voice of reason', 'doc_bold knight'],
                            discard: ['basil_practiced detective'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should banish this location and play a character from discard for free', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.prideLandsJungleOasis);
                    context.player1.clickPrompt('[OUR HUMBLE HOME] Banish this location to play a character from your discard for free.');

                    // Target Basil in discard
                    context.player1.clickCard(context.basilPracticedDetective);

                    expect(context.basilPracticedDetective).toBeInZone('character');
                    expect(context.prideLandsJungleOasis).toBeInZone('discard');
                });
            });

            describe('when fewer than 3 characters are at this location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            location: [{
                                card: 'pride lands_jungle oasis',
                                charactersIn: ['elsa_snow queen', 'flounder_voice of reason']
                            }],
                            character: ['elsa_snow queen', 'flounder_voice of reason'],
                            discard: ['basil_practiced detective'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should not allow the ability when fewer than 3 characters are here', function () {
                    const { context } = contextRef;

                    // Location card is not selectable when condition not met (fewer than 3 chars)
                    expect(context.player1).not.toBeAbleToSelect(context.prideLandsJungleOasis);
                });
            });
        });
    });
});
