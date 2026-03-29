describe('Visiting Christmas Past', function() {
    integration(function(contextRef) {
        describe('Put cards from under characters into inkwell', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['visiting christmas past'],
                        character: [{ card: 'gaston_frightful bully', cardsUnder: ['stitch_rock star'] }],
                        inkwell: 5
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should verify cardsUnder test setup works', function () {
                const { context } = contextRef;

                expect(context.gastonFrightfulBully.hasCardUnder()).toBeTrue();
                expect(context.gastonFrightfulBully.numberOfCardsUnder()).toBe(1);
                expect(context.stitchRockStar.zoneName).toBe('under');
            });

            it('should allow choosing to ink nothing', function () {
                const { context } = contextRef;

                expect(context.gastonFrightfulBully.hasCardUnder()).toBeTrue();

                context.player1.clickCard(context.visitingChristmasPast);
                context.player1.clickPrompt('Play Visiting Christmas Past');

                // Distribute 0 cards
                context.player1.setDistributeInkPromptState(new Map());

                expect(context.gastonFrightfulBully.hasCardUnder()).toBeTrue();
                expect(context.gastonFrightfulBully.numberOfCardsUnder()).toBe(1);
            });

            it('should ink 1 card from under a character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.visitingChristmasPast);
                context.player1.clickPrompt('Play Visiting Christmas Past');

                // Distribute 1 card from under Gaston
                context.player1.setDistributeInkPromptState(new Map([[context.gastonFrightfulBully, 1]]));

                expect(context.gastonFrightfulBully.hasCardUnder()).toBeFalse();
                expect(context.gastonFrightfulBully.numberOfCardsUnder()).toBe(0);
                expect(context.stitchRockStar.zoneName).toBe('inkwell');
            });
        });

        describe('No cards under any characters or locations', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['visiting christmas past'],
                        character: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should resolve with no effect when no cards are under any characters', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.visitingChristmasPast);
                context.player1.clickPrompt('Play Visiting Christmas Past');

                expect(context.visitingChristmasPast).toBeInZone('discard');
            });
        });
        describe('Multiple cards under a single character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['visiting christmas past'],
                        character: [{ card: 'gaston_frightful bully', cardsUnder: ['stitch_rock star', 'doc_bold knight'] }],
                        inkwell: 5
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should ink all cards from under a character when amount equals total', function () {
                const { context } = contextRef;

                expect(context.gastonFrightfulBully.numberOfCardsUnder()).toBe(2);

                context.player1.clickCard(context.visitingChristmasPast);
                context.player1.clickPrompt('Play Visiting Christmas Past');

                context.player1.setDistributeInkPromptState(new Map([[context.gastonFrightfulBully, 2]]));

                expect(context.gastonFrightfulBully.hasCardUnder()).toBeFalse();
                expect(context.gastonFrightfulBully.numberOfCardsUnder()).toBe(0);
                expect(context.stitchRockStar.zoneName).toBe('inkwell');
                expect(context.docBoldKnight.zoneName).toBe('inkwell');
            });

            it('should ink only some cards from under a character when distributing less than total', function () {
                const { context } = contextRef;

                expect(context.gastonFrightfulBully.numberOfCardsUnder()).toBe(2);

                context.player1.clickCard(context.visitingChristmasPast);
                context.player1.clickPrompt('Play Visiting Christmas Past');

                context.player1.setDistributeInkPromptState(new Map([[context.gastonFrightfulBully, 1]]));

                expect(context.gastonFrightfulBully.numberOfCardsUnder()).toBe(1);
            });
        });

        describe('Cards under a location', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['visiting christmas past'],
                        location: [{ card: 'scrooge\'s counting house_ebenezer\'s office', cardsUnder: ['stitch_rock star'] }],
                        inkwell: 5
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should ink a card from under a location', function () {
                const { context } = contextRef;

                expect(context.scroogesCountingHouseEbenezersOffice.hasCardUnder()).toBeTrue();

                context.player1.clickCard(context.visitingChristmasPast);
                context.player1.clickPrompt('Play Visiting Christmas Past');

                context.player1.setDistributeInkPromptState(new Map([[context.scroogesCountingHouseEbenezersOffice, 1]]));

                expect(context.scroogesCountingHouseEbenezersOffice.hasCardUnder()).toBeFalse();
                expect(context.scroogesCountingHouseEbenezersOffice.numberOfCardsUnder()).toBe(0);
                expect(context.stitchRockStar.zoneName).toBe('inkwell');
            });
        });

        describe('Cards under both a character and a location', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['visiting christmas past'],
                        character: [{ card: 'gaston_frightful bully', cardsUnder: ['stitch_rock star'] }],
                        location: [{ card: 'scrooge\'s counting house_ebenezer\'s office', cardsUnder: ['doc_bold knight'] }],
                        inkwell: 5
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should ink cards from both a character and a location', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.visitingChristmasPast);
                context.player1.clickPrompt('Play Visiting Christmas Past');

                context.player1.setDistributeInkPromptState(new Map([
                    [context.gastonFrightfulBully, 1],
                    [context.scroogesCountingHouseEbenezersOffice, 1]
                ]));

                expect(context.gastonFrightfulBully.hasCardUnder()).toBeFalse();
                expect(context.scroogesCountingHouseEbenezersOffice.hasCardUnder()).toBeFalse();
                expect(context.stitchRockStar.zoneName).toBe('inkwell');
                expect(context.docBoldKnight.zoneName).toBe('inkwell');
            });

            it('should ink from only the character and leave location cards untouched', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.visitingChristmasPast);
                context.player1.clickPrompt('Play Visiting Christmas Past');

                context.player1.setDistributeInkPromptState(new Map([[context.gastonFrightfulBully, 1]]));

                expect(context.gastonFrightfulBully.hasCardUnder()).toBeFalse();
                expect(context.scroogesCountingHouseEbenezersOffice.hasCardUnder()).toBeTrue();
                expect(context.stitchRockStar.zoneName).toBe('inkwell');
                expect(context.docBoldKnight.zoneName).not.toBe('inkwell');
            });

            it('should ink from only the location and leave character cards untouched', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.visitingChristmasPast);
                context.player1.clickPrompt('Play Visiting Christmas Past');

                context.player1.setDistributeInkPromptState(new Map([[context.scroogesCountingHouseEbenezersOffice, 1]]));

                expect(context.gastonFrightfulBully.hasCardUnder()).toBeTrue();
                expect(context.scroogesCountingHouseEbenezersOffice.hasCardUnder()).toBeFalse();
                expect(context.stitchRockStar.zoneName).not.toBe('inkwell');
                expect(context.docBoldKnight.zoneName).toBe('inkwell');
            });
        });

        describe('Opponent\'s under cards are not targetable', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['visiting christmas past'],
                        character: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'gaston_frightful bully', cardsUnder: ['stitch_rock star'] }]
                    }
                });
            });

            it('should resolve with no effect when only the opponent has cards under characters', function () {
                const { context } = contextRef;

                expect(context.gastonFrightfulBully.hasCardUnder()).toBeTrue();

                context.player1.clickCard(context.visitingChristmasPast);
                context.player1.clickPrompt('Play Visiting Christmas Past');

                expect(context.visitingChristmasPast).toBeInZone('discard');
                expect(context.gastonFrightfulBully.hasCardUnder()).toBeTrue();
                expect(context.stitchRockStar.zoneName).toBe('under');
            });
        });

        describe('Visiting Christmas Past goes to discard after play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['visiting christmas past'],
                        character: [{ card: 'gaston_frightful bully', cardsUnder: ['stitch_rock star'] }],
                        inkwell: 5
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should be in discard zone after being played and inking a card', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.visitingChristmasPast);
                context.player1.clickPrompt('Play Visiting Christmas Past');

                context.player1.setDistributeInkPromptState(new Map([[context.gastonFrightfulBully, 1]]));

                expect(context.visitingChristmasPast).toBeInZone('discard');
            });
        });
    });
});
