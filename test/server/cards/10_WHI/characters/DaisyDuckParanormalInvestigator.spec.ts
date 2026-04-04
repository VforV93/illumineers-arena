describe('Daisy Duck - Paranormal Investigator', function() {
    integration(function(contextRef) {
        describe('[STRANGE HAPPENINGS] While this character is exerted, cards enter opponents\' inkwells exerted', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'daisy duck_paranormal investigator', exerted: true }]
                    },
                    player2: {
                        hand: ['elsa_snow queen', 'ariel_adventurous collector'],
                        deck: ['doc_bold knight', 'pete_games referee']
                    }
                });
            });

            it('should cause opponent\'s inked card to enter inkwell exerted when Daisy is exerted', function () {
                const { context } = contextRef;

                // Pass to opponent's turn
                context.player1.passAction();

                // Opponent inks a card
                context.player2.clickCard(context.elsaSnowQueen);
                context.player2.clickPrompt('Ink');

                // The inked card should be in inkwell but exerted (not ready)
                expect(context.elsaSnowQueen).toBeInZone('inkwell');
                expect(context.elsaSnowQueen.exerted).toBe(true);
            });
        });

        describe('[STRANGE HAPPENINGS] should NOT affect opponent when Daisy is ready', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['daisy duck_paranormal investigator']
                    },
                    player2: {
                        hand: ['elsa_snow queen', 'ariel_adventurous collector'],
                        deck: ['doc_bold knight', 'pete_games referee']
                    }
                });
            });

            it('should allow opponent\'s inked card to enter inkwell ready when Daisy is ready', function () {
                const { context } = contextRef;

                // Daisy is NOT exerted
                expect(context.daisyDuckParanormalInvestigator.exerted).toBe(false);

                // Pass to opponent's turn
                context.player1.passAction();

                // Opponent inks a card
                context.player2.clickCard(context.elsaSnowQueen);
                context.player2.clickPrompt('Ink');

                // The inked card should be in inkwell and ready (normal behavior)
                expect(context.elsaSnowQueen).toBeInZone('inkwell');
                expect(context.elsaSnowQueen.exerted).toBe(false);
            });
        });

        describe('[STRANGE HAPPENINGS] should NOT affect own player\'s inkwell', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'daisy duck_paranormal investigator', exerted: true }],
                        hand: ['elsa_snow queen', 'ariel_adventurous collector'],
                        deck: ['doc_bold knight', 'pete_games referee']
                    },
                    player2: {}
                });
            });

            it('should allow own inked card to enter inkwell ready when Daisy is exerted', function () {
                const { context } = contextRef;

                // Daisy is exerted
                expect(context.daisyDuckParanormalInvestigator.exerted).toBe(true);

                // Ink a card from own hand
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Ink');

                // Own inked card should be ready (not affected by STRANGE HAPPENINGS)
                expect(context.elsaSnowQueen).toBeInZone('inkwell');
                expect(context.elsaSnowQueen.exerted).toBe(false);
            });
        });
    });
});
