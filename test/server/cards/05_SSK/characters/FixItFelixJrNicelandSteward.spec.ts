describe('Fix-It Felix, Jr. Niceland Steward', function () {
    integration(function (contextRef) {
        describe('[BUILDING TOGETHER] Your locations get +2 Willpower.', function () {
            describe('when Felix is in play with a location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['fix-it felix, jr._niceland steward'],
                            location: ['sherwood forest_outlaw hideaway']
                        },
                        player2: {}
                    });
                });

                it('should give locations +2 Willpower', function () {
                    const { context } = contextRef;

                    // Sherwood Forest base willpower + 2 from Felix
                    const baseWillpower = context.sherwoodForestOutlawHideaway.baseStats?.willpower ?? context.sherwoodForestOutlawHideaway.getPrintedWillpower?.();
                    const currentWillpower = context.sherwoodForestOutlawHideaway.getWillpower();

                    expect(currentWillpower).toBe(baseWillpower + 2);
                });
            });
        });
    });
});
