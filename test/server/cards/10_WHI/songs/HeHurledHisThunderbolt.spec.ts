describe('He Hurled His Thunderbolt', function() {
    integration(function(contextRef) {
        describe('He Hurled His Thunderbolt\'s basic ability', function() {
            describe('He Hurled His Thunderbolt with no Deity characters in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['he hurled his thunderbolt'],
                            character: [
                                'zeus_missing his spark', // Deity character
                                'doc_bold knight' // Non-Deity character
                            ],
                            inkwell: 4
                        },
                        player2: {
                            character: ['mickey mouse_giant mouse'] // 10 willpower, survives 4 damage
                        }
                    });
                });

                it('should deal 4 damage to chosen character', function () {
                    const { context } = contextRef;

                    const mickey = context.mickeyMouseGiantMouse;
                    const initialMickeyDamage = mickey.damage;

                    // Play He Hurled His Thunderbolt
                    context.player1.clickCard(context.heHurledHisThunderbolt);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play He Hurled His Thunderbolt',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play He Hurled His Thunderbolt');

                    // Should prompt to select a character to damage
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.zeusMissingHisSpark,
                        context.docBoldKnight,
                        context.mickeyMouseGiantMouse
                    ]);
                    context.player1.clickCard(mickey);

                    // Mickey should have 4 damage
                    expect(mickey.damage).toBe(initialMickeyDamage + 4);
                    expect(context.heHurledHisThunderbolt).toBeInZone('discard');
                });
            });

            describe('He Hurled His Thunderbolt with Deity characters in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['he hurled his thunderbolt'],
                            character: ['doc_bold knight', 'basil_practiced detective', 'hades_looking for a deal'],
                            inkwell: 4
                        },
                        player2: {
                            character: ['mickey mouse_giant mouse']
                        }
                    });
                });

                it('should still work with no Deity characters in play', function () {
                    const { context } = contextRef;

                    const mickey = context.mickeyMouseGiantMouse;
                    const initialMickeyDamage = mickey.damage;

                    // Play He Hurled His Thunderbolt
                    context.player1.clickCard(context.heHurledHisThunderbolt);
                    context.player1.clickPrompt('Play He Hurled His Thunderbolt');
                    context.player1.clickCard(mickey);

                    // Mickey should have 4 damage
                    expect(mickey.damage).toBe(initialMickeyDamage + 4);
                    expect(context.heHurledHisThunderbolt).toBeInZone('discard');

                    // Hades should have Challenger +2
                    expect(context.hadesLookingForADeal.hasSomeKeyword('challenger')).toBe(true);
                });
            });

            describe('He Hurled His Thunderbolt can be sung', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['he hurled his thunderbolt', 'doc_bold knight'],
                            character: []
                        },
                        player2: {
                            character: ['mickey mouse_giant mouse']
                        }
                    });
                });

                it('should be a song card with cost 4', function () {
                    const { context } = contextRef;

                    // Play a character with cost 4+ that can sing
                    context.player1.clickCard(context.docBoldKnight);
                    context.player1.clickPrompt('Play Doc');

                    // Doc has cost 2, which is less than 4, so he can't sing this song
                    // But the card itself should be a song
                    expect(context.heHurledHisThunderbolt).toBeInZone('hand');
                    expect(context.heHurledHisThunderbolt.isSong()).toBe(true);
                    expect(context.heHurledHisThunderbolt.cost).toBe(4);
                });
            });
        });
    });
});

