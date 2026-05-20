// Round-trip integration test for Phase B PR 12: LocationProperties.charactersIn migrated to @stateValue.

describe('LocationProperties.charactersIn round-trip (Phase B PR 12)', function () {
    integration(function (contextRef) {
        describe('charactersInRefs state field', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: ['merlin\'s cottage_the wizard\'s home']
                    },
                    player2: {}
                });
            });

            it('defaults to empty array (enabled) when location is in play', function () {
                const { context } = contextRef;
                const location = context.merlinsCottageTheWizardsHome as any;

                const state = location.getState() as any;
                // When a location enters play, setCharactersInEnabled(true) is called.
                // The state field should be a non-null array (empty, no characters in).
                expect(state.charactersInRefs).not.toBeNull();
                expect(Array.isArray(state.charactersInRefs)).toBe(true);
                expect(state.charactersInRefs.length).toBe(0);
            });

            it('public charactersIn getter resolves to empty array when no characters are present', function () {
                const { context } = contextRef;
                const location = context.merlinsCottageTheWizardsHome as any;

                expect(location.charactersIn.length).toBe(0);
            });

            it('setCharactersInEnabled(false) sets state to null sentinel', function () {
                const { context } = contextRef;
                const location = context.merlinsCottageTheWizardsHome as any;

                location.setCharactersInEnabled(false);

                const state = location.getState() as any;
                expect(state.charactersInRefs).toBeNull();
            });

            it('round-trips through getState/setState', function () {
                const { context } = contextRef;
                const location = context.merlinsCottageTheWizardsHome as any;

                // Capture enabled state (location is in play, so already enabled)
                const capturedEnabled = location.getState();

                // Disable it
                location.setCharactersInEnabled(false);
                const stateAfterDisable = location.getState() as any;
                expect(stateAfterDisable.charactersInRefs).toBeNull();

                // Restore
                location.setState(capturedEnabled);
                const stateRestored = location.getState() as any;
                expect(stateRestored.charactersInRefs).not.toBeNull();
                expect(Array.isArray(stateRestored.charactersInRefs)).toBe(true);
            });
        });
    });
});
