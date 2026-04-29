describe('PlayableCard getSummary', function () {
    // ── 1. Character in hand: cost, printedCost, inkable ──────────────────────
    integration(function (contextRef) {
        describe('when a character card is in hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['elsa_snow queen'],
                        deck: ['pete_games referee']
                    },
                    player2: {}
                });
            });

            it('should include inkable, cost, and printedCost as numbers/booleans', function () {
                const { context } = contextRef;
                const card = context.elsaSnowQueen;
                const player = context.player1.player;

                const summary = card.getSummary(player);

                expect(typeof summary.inkable).toBe('boolean');
                expect(typeof summary.printedCost).toBe('number');
                expect(typeof summary.cost).toBe('number');
            });

            it('cost should equal printedCost when no cost reducers are active', function () {
                const { context } = contextRef;
                const card = context.elsaSnowQueen;
                const player = context.player1.player;

                const summary = card.getSummary(player);

                expect(summary.cost).toBe(summary.printedCost);
            });
        });
    });

    // ── 2. Action card in hand: action ability in cardAbilities ────────────────
    integration(function (contextRef) {
        describe('when an implemented action card is in hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['develop your brain'],
                        deck: ['pete_games referee', 'elsa_snow queen']
                    },
                    player2: {}
                });
            });

            it('should include the action ability in cardAbilities with abilityType "event"', function () {
                const { context } = contextRef;
                const card = context.developYourBrain;
                const player = context.player1.player;

                const summary = card.getSummary(player);

                expect(summary.cardAbilities).toBeDefined();
                const eventEntry = (summary.cardAbilities as any[])?.find(
                    (a: any) => a.abilityType === 'event'
                );
                expect(eventEntry).toBeDefined();
                expect(typeof eventEntry.title).toBe('string');
                expect(eventEntry.gained).toBe(false);
            });
        });
    });

    // ── 3. Bodyguard keyword ability is filtered out of cardAbilities triggers ──
    // This verifies BodyguardAbility.isKeywordAbility() === true so that the
    // triggered ability registered by Bodyguard is not surfaced as a card ability
    // entry (it would clutter the card panel with an internal implementation detail).
    integration(function (contextRef) {
        describe('when a character with Bodyguard is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pluto_determined defender'],
                        hand: ['pete_games referee']
                    },
                    player2: {}
                });
            });

            it('should surface Bodyguard in keywords and not as a triggered entry in cardAbilities', function () {
                const { context } = contextRef;
                const card = context.plutoDeterminedDefender;
                const player = context.player1.player;

                const summary = card.getSummary(player);

                // Bodyguard must appear in the keywords list
                const bodyguardKeyword = (summary.keywords as any[])?.find(
                    (k: any) => k.name === 'bodyguard'
                );
                expect(bodyguardKeyword).toBeDefined();

                // BodyguardAbility.isKeywordAbility() === true means it is filtered out
                // of the triggered-ability entries in cardAbilities.
                const bodyguardTrigger = (summary.cardAbilities as any[] | undefined)?.find(
                    (a: any) => a.abilityType === 'triggered' && String(a.title).toLowerCase()
                        .includes('bodyguard')
                );
                expect(bodyguardTrigger).toBeUndefined();
            });
        });
    });

    // ── 4. Character in play: no alternatePlay entries in cardAbilities ────────
    integration(function (contextRef) {
        describe('when a character card is already in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['pete_games referee']
                    },
                    player2: {}
                });
            });

            it('should not include alternatePlay entries in cardAbilities', function () {
                const { context } = contextRef;
                const card = context.elsaSnowQueen;
                const player = context.player1.player;

                const summary = card.getSummary(player);

                const alternatePlays = (summary.cardAbilities as any[] | undefined)?.filter(
                    (a: any) => a.abilityType === 'alternatePlay'
                );
                expect(alternatePlays?.length ?? 0).toBe(0);
            });
        });
    });
});
