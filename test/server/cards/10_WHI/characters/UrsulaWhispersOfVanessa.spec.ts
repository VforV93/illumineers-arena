describe('Ursula Whispers Of Vanessa', function() {
    integration(function(contextRef) {
        describe('Ursula\'s ability [SLIPPERY SPELL] - base stats without card under', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['ursula_whisper of vanessa'],
                        hand: []
                    },
                    player2: {

                    }
                });
            });

            it('should have base lore when no card is under her', function () {
                const { context } = contextRef;

                expect(context.ursulaWhisperOfVanessa).toBeInZone('character');
                expect(context.ursulaWhisperOfVanessa.getQuestValue()).toBe(2);  // Base lore
                expect(context.ursulaWhisperOfVanessa.hasSomeKeyword('evasive')).toBeFalse();
            });
        });

        describe('Ursula\'s Boost ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['ursula_whisper of vanessa'],
                        hand: [],
                        deck: ['elsa_snow queen', 'basil_practiced detective', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {

                    }
                });
            });

            it('should have the Boost keyword', function () {
                const { context } = contextRef;

                expect(context.ursulaWhisperOfVanessa).toBeInZone('character');
                expect(context.ursulaWhisperOfVanessa.hasSomeKeyword('boost')).toBeTrue();
            });

            it('should be able to use Boost to put a card under Ursula', function () {
                const { context } = contextRef;

                // Initially no card under Ursula
                expect(context.ursulaWhisperOfVanessa.hasCardUnder()).toBeFalse();

                // Use Boost ability
                context.player1.clickCard(context.ursulaWhisperOfVanessa);
                expect(context.player1).toHaveEnabledPromptButtons([
                    '[Boost] 1<INK_COST>',
                    'Cancel'
                ]);
                context.player1.clickPrompt('[Boost] 1<INK_COST>');

                // After using Boost, Ursula should have a card under her
                expect(context.ursulaWhisperOfVanessa.hasCardUnder()).toBeTrue();
            });
        });

        describe('Ursula\'s ability [SLIPPERY SPELL] - +1 LORE with card under', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['ursula_whisper of vanessa'],
                        hand: [],
                        deck: ['elsa_snow queen', 'basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {

                    }
                });
            });

            it('should gain +1 LORE when there is a card under her', function () {
                const { context } = contextRef;

                expect(context.ursulaWhisperOfVanessa).toBeInZone('character');

                // Initially no card under Ursula
                expect(context.ursulaWhisperOfVanessa.hasCardUnder()).toBeFalse();
                expect(context.ursulaWhisperOfVanessa.getQuestValue()).toBe(2);  // Base lore

                // Use Boost ability to put a card under her
                context.player1.clickCard(context.ursulaWhisperOfVanessa);
                context.player1.clickPrompt('[Boost] 1<INK_COST>');

                // After using Boost, Ursula should have +1 LORE
                expect(context.ursulaWhisperOfVanessa.hasCardUnder()).toBeTrue();
                expect(context.ursulaWhisperOfVanessa.getQuestValue()).toBe(3);  // Base 2 + 1 from ability
            });
        });

        describe('Ursula\'s ability [SLIPPERY SPELL] - gains Evasive with card under', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['ursula_whisper of vanessa'],
                        hand: [],
                        deck: ['elsa_snow queen', 'basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {

                    }
                });
            });

            it('should gain Evasive when there is a card under her', function () {
                const { context } = contextRef;

                expect(context.ursulaWhisperOfVanessa).toBeInZone('character');

                // Initially no Evasive
                expect(context.ursulaWhisperOfVanessa.hasCardUnder()).toBeFalse();
                expect(context.ursulaWhisperOfVanessa.hasSomeKeyword('evasive')).toBeFalse();

                // Use Boost ability to put a card under her
                context.player1.clickCard(context.ursulaWhisperOfVanessa);
                context.player1.clickPrompt('[Boost] 1<INK_COST>');

                // After using Boost, Ursula should gain Evasive
                expect(context.ursulaWhisperOfVanessa.hasCardUnder()).toBeTrue();
                expect(context.ursulaWhisperOfVanessa.hasSomeKeyword('evasive')).toBeTrue();
            });
        });

        describe('Ursula\'s ability [SLIPPERY SPELL] - Evasive prevents non-Evasive challenges', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['ursula_whisper of vanessa'],
                        hand: [],
                        deck: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should prevent non-Evasive characters from challenging Ursula when she has Evasive', function () {
                const { context } = contextRef;

                // Use Boost ability to give Ursula Evasive
                context.player1.clickCard(context.ursulaWhisperOfVanessa);
                context.player1.clickPrompt('[Boost] 1<INK_COST>');

                expect(context.ursulaWhisperOfVanessa.hasSomeKeyword('evasive')).toBeTrue();
                expect(context.docBoldKnight.hasSomeKeyword('evasive')).toBeFalse();

                // Pass to opponent's turn
                context.player1.passAction();

                // Opponent tries to use Doc Bold Knight - should only be able to Quest since Ursula has Evasive
                context.player2.clickCard(context.docBoldKnight);

                // Doc should not have Challenge option (no valid targets due to Evasive)
                expect(context.player2).toHaveEnabledPromptButtons(['Quest', 'Cancel']);
            });
        });

        describe('Ursula\'s ability [SLIPPERY SPELL] - combined bonuses', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['ursula_whisper of vanessa'],
                        hand: [],
                        deck: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {

                    }
                });
            });

            it('should gain both +1 LORE and Evasive when there is a card under her', function () {
                const { context } = contextRef;

                expect(context.ursulaWhisperOfVanessa).toBeInZone('character');

                // Initially no bonuses
                expect(context.ursulaWhisperOfVanessa.hasCardUnder()).toBeFalse();
                expect(context.ursulaWhisperOfVanessa.getQuestValue()).toBe(2);
                expect(context.ursulaWhisperOfVanessa.hasSomeKeyword('evasive')).toBeFalse();

                // Use Boost ability
                context.player1.clickCard(context.ursulaWhisperOfVanessa);
                context.player1.clickPrompt('[Boost] 1<INK_COST>');

                // After using Boost, Ursula should have both bonuses
                expect(context.ursulaWhisperOfVanessa.hasCardUnder()).toBeTrue();
                expect(context.ursulaWhisperOfVanessa.getQuestValue()).toBe(3);  // Base 2 + 1
                expect(context.ursulaWhisperOfVanessa.hasSomeKeyword('evasive')).toBeTrue();
            });
        });
    });
});

