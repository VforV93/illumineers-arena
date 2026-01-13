describe('06_AZS Vanilla Characters', function() {
    integration(function(contextRef) {
        describe('All vanilla characters should be recognized by the game engine', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: [
                            'abu_bold helmsman',
                            'aladdin_fearless navigator',
                            'b.e.n._eccentric robot',
                            'basil_hypnotized mouse',
                            'dawson_basil\'s assistant',
                            'dr. delbert doppler_fussy astronomer',
                            'gadget hackwrench_perceptive mouse',
                            'gantu_captain crankyhead',
                            'genie_excited shipbuilder',
                            'goofy_flying goof',
                            'gopher_ship\'s carpenter',
                            'heathcliff_stoic butler',
                            'hercules_unwavering demigod',
                            'hiram flaversham_intrigued inventor',
                            'john darling_sophisticated swordsman',
                            'kakamora_boarding party',
                            'king hubert_phillip\'s father',
                            'kohut_trusted marine',
                            'magic carpet_amazing flier',
                            'march hare_absurd host',
                            'markowski_space trooper',
                            'mertle edmonds_lilo\'s rival',
                            'michael darling_playful swordsman',
                            'monterey jack_good-hearted ranger',
                            'mr. arrow_legacy\'s first mate',
                            'olivia flaversham_the toymaker\'s daughter',
                            'pete_freebooter',
                            'prince naveen_carefree explorer',
                            'prince naveen_vigilant first mate',
                            'prince phillip_royal explorer',
                            'rafiki_shaman of the savanna',
                            'scar_tempestuous lion',
                            'simba_happy-go-lucky',
                            'sisu_in her element',
                            'the walrus_greedy gourmand',
                            'tinker bell_fast flier',
                            'tootles_lost boy',
                            'tuk tuk_big buddy',
                            'yokai_professor callaghan'
                        ]
                    }
                });
            });

            it('should load all vanilla characters without errors', function () {
                const { context } = contextRef;

                // Verify all cards are loaded and accessible
                expect(context.abuBoldHelmsman).toBeDefined();
                expect(context.aladdinFearlessNavigator).toBeDefined();
                expect(context.benEccentricRobot).toBeDefined();
                expect(context.basilHypnotizedMouse).toBeDefined();
                expect(context.dawsonBasilsAssistant).toBeDefined();
                expect(context.drDelbertDopplerFussyAstronomer).toBeDefined();
                expect(context.gadgetHackwrenchPerceptiveMouse).toBeDefined();
                expect(context.gantuCaptainCrankyhead).toBeDefined();
                expect(context.genieExcitedShipbuilder).toBeDefined();
                expect(context.goofyFlyingGoof).toBeDefined();
                expect(context.gopherShipsCarpenter).toBeDefined();
                expect(context.heathcliffStoicButler).toBeDefined();
                expect(context.herculesUnwaveringDemigod).toBeDefined();
                expect(context.hiramFlavershamIntriguedInventor).toBeDefined();
                expect(context.johnDarlingSophisticatedSwordsman).toBeDefined();
                expect(context.kakamoraBoardingParty).toBeDefined();
                expect(context.kingHubertPhillipsFather).toBeDefined();
                expect(context.kohutTrustedMarine).toBeDefined();
                expect(context.magicCarpetAmazingFlier).toBeDefined();
                expect(context.marchHareAbsurdHost).toBeDefined();
                expect(context.markowskiSpaceTrooper).toBeDefined();
                expect(context.mertleEdmondsLilosRival).toBeDefined();
                expect(context.michaelDarlingPlayfulSwordsman).toBeDefined();
                expect(context.montereyJackGoodheartedRanger).toBeDefined();
                expect(context.mrArrowLegacysFirstMate).toBeDefined();
                expect(context.oliviaFlavershamTheToymakersDaughter).toBeDefined();
                expect(context.peteFreebooter).toBeDefined();
                expect(context.princeNaveenCarefreeExplorer).toBeDefined();
                expect(context.princeNaveenVigilantFirstMate).toBeDefined();
                expect(context.princePhillipRoyalExplorer).toBeDefined();
                expect(context.rafikiShamanOfTheSavanna).toBeDefined();
                expect(context.scarTempestuousLion).toBeDefined();
                expect(context.simbaHappygolucky).toBeDefined();
                expect(context.sisuInHerElement).toBeDefined();
                expect(context.theWalrusGreedyGourmand).toBeDefined();
                expect(context.tinkerBellFastFlier).toBeDefined();
                expect(context.tootlesLostBoy).toBeDefined();
                expect(context.tukTukBigBuddy).toBeDefined();
                expect(context.yokaiProfessorCallaghan).toBeDefined();

                // Verify all cards are in hand
                expect(context.abuBoldHelmsman).toBeInZone('hand');
                expect(context.aladdinFearlessNavigator).toBeInZone('hand');
                expect(context.benEccentricRobot).toBeInZone('hand');
                expect(context.basilHypnotizedMouse).toBeInZone('hand');
                expect(context.dawsonBasilsAssistant).toBeInZone('hand');
                expect(context.drDelbertDopplerFussyAstronomer).toBeInZone('hand');
                expect(context.gadgetHackwrenchPerceptiveMouse).toBeInZone('hand');
                expect(context.gantuCaptainCrankyhead).toBeInZone('hand');
                expect(context.genieExcitedShipbuilder).toBeInZone('hand');
                expect(context.goofyFlyingGoof).toBeInZone('hand');
                expect(context.gopherShipsCarpenter).toBeInZone('hand');
                expect(context.heathcliffStoicButler).toBeInZone('hand');
                expect(context.herculesUnwaveringDemigod).toBeInZone('hand');
                expect(context.hiramFlavershamIntriguedInventor).toBeInZone('hand');
                expect(context.johnDarlingSophisticatedSwordsman).toBeInZone('hand');
                expect(context.kakamoraBoardingParty).toBeInZone('hand');
                expect(context.kingHubertPhillipsFather).toBeInZone('hand');
                expect(context.kohutTrustedMarine).toBeInZone('hand');
                expect(context.magicCarpetAmazingFlier).toBeInZone('hand');
                expect(context.marchHareAbsurdHost).toBeInZone('hand');
                expect(context.markowskiSpaceTrooper).toBeInZone('hand');
                expect(context.mertleEdmondsLilosRival).toBeInZone('hand');
                expect(context.michaelDarlingPlayfulSwordsman).toBeInZone('hand');
                expect(context.montereyJackGoodheartedRanger).toBeInZone('hand');
                expect(context.mrArrowLegacysFirstMate).toBeInZone('hand');
                expect(context.oliviaFlavershamTheToymakersDaughter).toBeInZone('hand');
                expect(context.peteFreebooter).toBeInZone('hand');
                expect(context.princeNaveenCarefreeExplorer).toBeInZone('hand');
                expect(context.princeNaveenVigilantFirstMate).toBeInZone('hand');
                expect(context.princePhillipRoyalExplorer).toBeInZone('hand');
                expect(context.rafikiShamanOfTheSavanna).toBeInZone('hand');
                expect(context.scarTempestuousLion).toBeInZone('hand');
                expect(context.simbaHappygolucky).toBeInZone('hand');
                expect(context.sisuInHerElement).toBeInZone('hand');
                expect(context.theWalrusGreedyGourmand).toBeInZone('hand');
                expect(context.tinkerBellFastFlier).toBeInZone('hand');
                expect(context.tootlesLostBoy).toBeInZone('hand');
                expect(context.tukTukBigBuddy).toBeInZone('hand');
                expect(context.yokaiProfessorCallaghan).toBeInZone('hand');
            });
        });
    });
});
