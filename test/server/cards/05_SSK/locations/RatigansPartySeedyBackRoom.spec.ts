describe('Ratigan\'s Party - Seedy Back Room', function () {
    integration(function (contextRef) {
        describe('[MISFITS\' REVELRY] While you have a damaged character here, this location gets +2 <LORE>.', function () {
            describe('when a damaged character is at this location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            location: [{
                                card: 'ratigan\'s party_seedy back room',
                                charactersIn: ['elsa_snow queen']
                            }],
                            character: [{ card: 'elsa_snow queen', damage: 1 }]
                        },
                        player2: {}
                    });
                });

                it('should grant +2 lore to this location while a damaged character is here', function () {
                    const { context } = contextRef;

                    expect(context.ratigansPartySeedyBackRoom.getQuestValue()).toBe(2);
                });
            });

            describe('when the character at this location is undamaged', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            location: [{
                                card: 'ratigan\'s party_seedy back room',
                                charactersIn: ['elsa_snow queen']
                            }],
                            character: ['elsa_snow queen']
                        },
                        player2: {}
                    });
                });

                it('should not grant +2 lore when no damaged characters are here', function () {
                    const { context } = contextRef;

                    expect(context.ratigansPartySeedyBackRoom.getQuestValue()).toBe(0);
                });
            });
        });
    });
});
