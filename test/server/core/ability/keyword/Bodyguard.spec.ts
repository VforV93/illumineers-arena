describe('Bodyguard keyword', function() {
    integration(function(contextRef) {
        describe('Bodyguard ability correctly work when played.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pluto_guard dog', 'elsa_snow queen'],
                        hand: ['pluto_determined defender']
                    },
                    player2: {
                    }
                });
            });

            it('Play the bodyguard character exerted', function () {
                const { context } = contextRef;

                expect(context.player1).toBeAbleToSelectAllOf([context.plutoDeterminedDefender]);
                context.player1.clickCard(context.plutoDeterminedDefender);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Pluto',
                    'Play Pluto with Shift',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Pluto');
                expect(context.player1).toHavePrompt('Do you want to play Pluto Determined Defender as Bodyguard?');
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Exerted',
                    'Play Ready'
                ]);

                context.player1.clickPrompt('Play Exerted');

                expect(context.plutoDeterminedDefender.exerted).toBe(true);
                expect(context.plutoDeterminedDefender).toBeInZone('character');
            });

            it('Play the bodyguard character ready', function () {
                const { context } = contextRef;

                expect(context.player1).toBeAbleToSelectAllOf([context.plutoDeterminedDefender]);
                context.player1.clickCard(context.plutoDeterminedDefender);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Pluto',
                    'Play Pluto with Shift',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Pluto');
                expect(context.player1).toHavePrompt('Do you want to play Pluto Determined Defender as Bodyguard?');
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Exerted',
                    'Play Ready'
                ]);

                context.player1.clickPrompt('Play Ready');

                expect(context.plutoDeterminedDefender.exerted).toBe(false);
                expect(context.plutoDeterminedDefender).toBeInZone('character');
            });

            it('Play the bodyguard character with shift exerted', function () {
                const { context } = contextRef;

                expect(context.player1).toBeAbleToSelectAllOf([context.plutoDeterminedDefender]);
                context.player1.clickCard(context.plutoDeterminedDefender);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Pluto',
                    'Play Pluto with Shift',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Pluto with Shift');
                expect(context.player1).toBeAbleToSelectExactly([context.plutoGuardDog]);
                context.player1.clickCard(context.plutoGuardDog);

                expect(context.player1).toHavePrompt('Do you want to play Pluto Determined Defender as Bodyguard?');
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Exerted',
                    'Play Ready'
                ]);

                context.player1.clickPrompt('Play Exerted');

                expect(context.plutoDeterminedDefender.exerted).toBe(true);
                expect(context.plutoDeterminedDefender).toBeInZone('character');
                expect(context.plutoGuardDog).toBeInZone('shift');
            });

            it('Play the bodyguard character with shift ready', function () {
                const { context } = contextRef;

                expect(context.player1).toBeAbleToSelectAllOf([context.plutoDeterminedDefender]);
                context.player1.clickCard(context.plutoDeterminedDefender);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Pluto',
                    'Play Pluto with Shift',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Pluto with Shift');
                expect(context.player1).toBeAbleToSelectExactly([context.plutoGuardDog]);
                context.player1.clickCard(context.plutoGuardDog);

                expect(context.player1).toHavePrompt('Do you want to play Pluto Determined Defender as Bodyguard?');
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Exerted',
                    'Play Ready'
                ]);

                context.player1.clickPrompt('Play Ready');

                expect(context.plutoDeterminedDefender.exerted).toBe(false);
                expect(context.plutoDeterminedDefender).toBeInZone('character');
                expect(context.plutoGuardDog).toBeInZone('shift');
            });
        });


        describe('Bodyguard ability works before triggered ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pluto_guard dog', 'lady_decisive dog'],
                        hand: ['pluto_determined defender']
                    },
                    player2: {
                    }
                });
            });

            it('Play the bodyguard character and prompt before triggered ability', function () {
                const { context } = contextRef;

                expect(context.player1).toBeAbleToSelectAllOf([context.plutoDeterminedDefender]);
                context.player1.clickCard(context.plutoDeterminedDefender);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Pluto',
                    'Play Pluto with Shift',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Pluto');
                expect(context.player1).toHavePrompt('Do you want to play Pluto Determined Defender as Bodyguard?');
                expect(context.ladyDecisiveDog.getStrength()).toBe(0);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Exerted',
                    'Play Ready'
                ]);

                context.player1.clickPrompt('Play Exerted');

                expect(context.plutoDeterminedDefender.exerted).toBe(true);
                expect(context.plutoDeterminedDefender).toBeInZone('character');
                expect(context.ladyDecisiveDog.getStrength()).toBe(1);
            });
        });
    });
});
