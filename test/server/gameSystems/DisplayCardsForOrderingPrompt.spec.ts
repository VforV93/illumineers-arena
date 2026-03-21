describe('DisplayCardsForOrderingPrompt', function () {
    integration(function (contextRef) {
        describe('when triggered via a SearchDeckSystem with orderRemainingCards', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['vision of the future'],
                        deck: ['captain hook_forceful duelist', 'doc_bold knight', 'pete_games referee', 'genie_wish fulfilled', 'elsa_the fifth spirit', 'hades_infernal schemer']
                    },
                    player2: {
                        hand: ['fire the cannons!']
                    }
                });
            });

            it('should show the ordering prompt after card selection with remaining cards displayed as viewOnly', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.visionOfTheFuture);
                context.player1.clickPrompt('Play Vision of the Future');

                // Select a card from the search
                context.player1.clickCardInDisplayCardPrompt(context.docBoldKnight);

                // The ordering prompt should now be active
                const prompt = context.player1.currentPrompt();
                expect(prompt.menuTitle).toBe('Choose the order for the remaining cards');
                expect(prompt.promptType).toBe('orderCards');
                expect(prompt.displayCards.length).toBe(4);

                // All display cards should be viewOnly
                for (const dc of prompt.displayCards) {
                    expect(dc.selectionState).toBe('viewOnly');
                }
            });

            it('should show waiting prompt to the opponent', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.visionOfTheFuture);
                context.player1.clickPrompt('Play Vision of the Future');
                context.player1.clickCardInDisplayCardPrompt(context.docBoldKnight);

                const opponentPrompt = context.player2.currentPrompt();
                expect(opponentPrompt.menuTitle).toBe('Waiting for opponent to order cards');
            });

            it('should accept the default order and place cards on the bottom of the deck', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.visionOfTheFuture);
                context.player1.clickPrompt('Play Vision of the Future');
                context.player1.clickCardInDisplayCardPrompt(context.docBoldKnight);

                // Accept default order
                context.player1.chooseCardOrder();

                // Doc should be in hand
                expect(context.docBoldKnight).toBeInZone('hand');

                // The 4 remaining searched cards should be at the bottom of the deck
                expect([
                    context.captainHookForcefulDuelist,
                    context.peteGamesReferee,
                    context.genieWishFulfilled,
                    context.elsaTheFifthSpirit,
                ]).toAllBeInBottomOfDeck(context.player1, 4);
            });

            it('should accept a custom order and place cards on the bottom of the deck in that order', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.visionOfTheFuture);
                context.player1.clickPrompt('Play Vision of the Future');
                context.player1.clickCardInDisplayCardPrompt(context.docBoldKnight);

                // Specify a custom order
                context.player1.chooseCardOrder([
                    context.elsaTheFifthSpirit,
                    context.genieWishFulfilled,
                    context.peteGamesReferee,
                    context.captainHookForcefulDuelist,
                ]);

                expect(context.docBoldKnight).toBeInZone('hand');

                // All remaining cards should be at the bottom
                expect([
                    context.captainHookForcefulDuelist,
                    context.peteGamesReferee,
                    context.genieWishFulfilled,
                    context.elsaTheFifthSpirit,
                ]).toAllBeInBottomOfDeck(context.player1, 4);

                // Verify the exact order on the bottom of the deck
                const deck = context.player1.deck;
                const bottomFour = deck.slice(deck.length - 4);
                expect(bottomFour[0].internalName).toBe('elsa_the fifth spirit');
                expect(bottomFour[1].internalName).toBe('genie_wish fulfilled');
                expect(bottomFour[2].internalName).toBe('pete_games referee');
                expect(bottomFour[3].internalName).toBe('captain hook_forceful duelist');
            });

            it('should deduplicate repeated UUIDs in the ordering submission (same length and order as valid input)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.visionOfTheFuture);
                context.player1.clickPrompt('Play Vision of the Future');
                context.player1.clickCardInDisplayCardPrompt(context.docBoldKnight);

                const prompt = context.player1.currentPrompt();
                const uuids = prompt.displayCards.map((dc) => dc.cardUuid);
                const badArg = [uuids[0], uuids[0], ...uuids.slice(1)].join(',');

                context.game.menuButton(context.player1.player.id, badArg, prompt.promptUuid, 'menuButton');
                context.game.continue();

                expect(context.docBoldKnight).toBeInZone('hand');
                expect([
                    context.captainHookForcefulDuelist,
                    context.peteGamesReferee,
                    context.genieWishFulfilled,
                    context.elsaTheFifthSpirit,
                ]).toAllBeInBottomOfDeck(context.player1, 4);
            });
        });

        describe('when only 1 remaining card after selection (no ordering prompt)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['vision of the future'],
                        deck: ['captain hook_forceful duelist', 'doc_bold knight']
                    },
                    player2: {
                        hand: ['fire the cannons!']
                    }
                });
            });

            it('should not show ordering prompt when only 1 remaining card', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.visionOfTheFuture);
                context.player1.clickPrompt('Play Vision of the Future');

                // Select one card — only 1 remaining, no ordering prompt should appear
                context.player1.clickCardInDisplayCardPrompt(context.docBoldKnight);

                // Should go straight through without ordering prompt
                expect(context.docBoldKnight).toBeInZone('hand');
                expect(context.captainHookForcefulDuelist).toBeInZone('deck');
            });
        });

        describe('when triggered via a multi-select search (Dig a Little Deeper)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dig a little deeper', 'basil_practiced detective'],
                        deck: ['captain hook_forceful duelist', 'doc_bold knight', 'pete_games referee', 'genie_wish fulfilled', 'elsa_the fifth spirit', 'belle_accomplished mystic', 'hades_infernal schemer', 'elsa_spirit of winter']
                    },
                    player2: {
                        hand: ['fire the cannons!']
                    }
                });
            });

            it('should show ordering prompt with remaining cards after multi-select', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.digALittleDeeper);
                context.player1.clickPrompt('Play Dig a Little Deeper');

                // Select 2 cards
                context.player1.clickCardInDisplayCardPrompt(context.genieWishFulfilled);
                context.player1.clickCardInDisplayCardPrompt(context.belleAccomplishedMystic);
                context.player1.clickPrompt('Done');

                // Ordering prompt should show the 5 remaining cards
                const prompt = context.player1.currentPrompt();
                expect(prompt.promptType).toBe('orderCards');
                expect(prompt.displayCards.length).toBe(5);

                // Complete the ordering
                context.player1.chooseCardOrder();

                expect(context.player1.hand.length).toBe(3);
                expect(context.player1.hand).toEqual([context.basilPracticedDetective, context.genieWishFulfilled, context.belleAccomplishedMystic]);
            });
        });

        describe('when take nothing is selected', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['judy hopps_uncovering clues'],
                        deck: ['elsa_snow queen', 'stitch_carefree surfer', 'captain hook_forceful duelist'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should show ordering prompt for all searched cards when nothing is selected', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.judyHoppsUncoveringClues);
                context.player1.clickPrompt('Play Judy Hopps');

                // Take nothing
                context.player1.clickPrompt('Take nothing');

                // Ordering prompt should show all 3 searched cards
                const prompt = context.player1.currentPrompt();
                expect(prompt.promptType).toBe('orderCards');
                expect(prompt.displayCards.length).toBe(3);

                context.player1.chooseCardOrder();

                // All 3 cards should be at the bottom of the deck
                expect([
                    context.elsaSnowQueen,
                    context.stitchCarefreeSurfer,
                    context.captainHookForcefulDuelist,
                ]).toAllBeInBottomOfDeck(context.player1, 3);
            });
        });
    });
});
