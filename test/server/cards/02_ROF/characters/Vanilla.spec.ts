describe('02_ROF Vanilla Characters', function() {
    integration(function(contextRef) {
        describe('All vanilla characters should be recognized by the game engine', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: [
                            'arthur_trained swordsman',
                            'baloo_fun-loving bear',
                            'basil_of baker street',
                            'basil_perceptive investigator',
                            'boun_precocious entrepreneur',
                            'card soldiers_full deck',
                            'caterpillar_calm and collected',
                            'cheshire cat_always grinning',
                            'chip the teacup_gentle soul',
                            'cinderella_ballroom sensation',
                            'cobra bubbles_just a social worker',
                            'donald duck_deep-sea diver',
                            'dr. facilier_savvy opportunist',
                            'duke weaselton_small-time crook',
                            'eli la bouff_big daddy',
                            'elsa_gloves off',
                            'eudora_accomplished seamstress',
                            'fairy godmother_here to help',
                            'felicia_always hungry',
                            'fidget_ratigan\'s henchman',
                            'flynn rider_confident vagabond',
                            'gaston_baritone bully',
                            'goofy_knight for a day',
                            'happy_good-natured',
                            'hercules_divine hero',
                            'hercules_hero in training',
                            'little john_loyal friend',
                            'lumiere_hotheaded candelabra',
                            'minnie mouse_stylish surfer',
                            'minnie mouse_zipping around',
                            'mulan_free spirit',
                            'mulan_soldier in training',
                            'owl_logical lecturer',
                            'pacha_village leader',
                            'piglet_very small animal',
                            'pinocchio_star attraction',
                            'prince charming_heir to the throne',
                            'prince naveen_penniless royal',
                            'queen of hearts_impulsive ruler',
                            'rabbit_reluctant host',
                            'ratigan_criminal mastermind',
                            'ray_easygoing firefly',
                            'raya_warrior of kumandra',
                            'the nokk_water spirit',
                            'the prince_never gives up',
                            'the queen_regal monarch',
                            'tiana_diligent waitress',
                            'tiana_true princess',
                            'tuk tuk_wrecking ball',
                            'virana_fang chief',
                            'winnie the pooh_hunny wizard',
                            'yzma_without beauty sleep'
                        ]
                    }
                });
            });

            it('should load all vanilla characters without errors', function () {
                const { context } = contextRef;

                // Verify all cards are loaded and accessible
                expect(context.arthurTrainedSwordsman).toBeDefined();
                expect(context.balooFunlovingBear).toBeDefined();
                expect(context.basilOfBakerStreet).toBeDefined();
                expect(context.basilPerceptiveInvestigator).toBeDefined();
                expect(context.bounPrecociousEntrepreneur).toBeDefined();
                expect(context.cardSoldiersFullDeck).toBeDefined();
                expect(context.caterpillarCalmAndCollected).toBeDefined();
                expect(context.cheshireCatAlwaysGrinning).toBeDefined();
                expect(context.chipTheTeacupGentleSoul).toBeDefined();
                expect(context.cinderellaBallroomSensation).toBeDefined();
                expect(context.cobraBubblesJustASocialWorker).toBeDefined();
                expect(context.donaldDuckDeepseaDiver).toBeDefined();
                expect(context.drFacilierSavvyOpportunist).toBeDefined();
                expect(context.dukeWeaseltonSmalltimeCrook).toBeDefined();
                expect(context.eliLaBouffBigDaddy).toBeDefined();
                expect(context.elsaGlovesOff).toBeDefined();
                expect(context.eudoraAccomplishedSeamstress).toBeDefined();
                expect(context.fairyGodmotherHereToHelp).toBeDefined();
                expect(context.feliciaAlwaysHungry).toBeDefined();
                expect(context.fidgetRatigansHenchman).toBeDefined();
                expect(context.flynnRiderConfidentVagabond).toBeDefined();
                expect(context.gastonBaritoneBully).toBeDefined();
                expect(context.goofyKnightForADay).toBeDefined();
                expect(context.happyGoodnatured).toBeDefined();
                expect(context.herculesDivineHero).toBeDefined();
                expect(context.herculesHeroInTraining).toBeDefined();
                expect(context.littleJohnLoyalFriend).toBeDefined();
                expect(context.lumiereHotheadedCandelabra).toBeDefined();
                expect(context.minnieMouseStylishSurfer).toBeDefined();
                expect(context.minnieMouseZippingAround).toBeDefined();
                expect(context.mulanFreeSpirit).toBeDefined();
                expect(context.mulanSoldierInTraining).toBeDefined();
                expect(context.owlLogicalLecturer).toBeDefined();
                expect(context.pachaVillageLeader).toBeDefined();
                expect(context.pigletVerySmallAnimal).toBeDefined();
                expect(context.pinocchioStarAttraction).toBeDefined();
                expect(context.princeCharmingHeirToTheThrone).toBeDefined();
                expect(context.princeNaveenPennilessRoyal).toBeDefined();
                expect(context.queenOfHeartsImpulsiveRuler).toBeDefined();
                expect(context.rabbitReluctantHost).toBeDefined();
                expect(context.ratiganCriminalMastermind).toBeDefined();
                expect(context.rayEasygoingFirefly).toBeDefined();
                expect(context.rayaWarriorOfKumandra).toBeDefined();
                expect(context.theNokkWaterSpirit).toBeDefined();
                expect(context.thePrinceNeverGivesUp).toBeDefined();
                expect(context.theQueenRegalMonarch).toBeDefined();
                expect(context.tianaDiligentWaitress).toBeDefined();
                expect(context.tianaTruePrincess).toBeDefined();
                expect(context.tukTukWreckingBall).toBeDefined();
                expect(context.viranaFangChief).toBeDefined();
                expect(context.winnieThePoohHunnyWizard).toBeDefined();
                expect(context.yzmaWithoutBeautySleep).toBeDefined();

                // Verify all cards are in hand
                expect(context.arthurTrainedSwordsman).toBeInZone('hand');
                expect(context.balooFunlovingBear).toBeInZone('hand');
                expect(context.basilOfBakerStreet).toBeInZone('hand');
                expect(context.basilPerceptiveInvestigator).toBeInZone('hand');
                expect(context.bounPrecociousEntrepreneur).toBeInZone('hand');
                expect(context.cardSoldiersFullDeck).toBeInZone('hand');
                expect(context.caterpillarCalmAndCollected).toBeInZone('hand');
                expect(context.cheshireCatAlwaysGrinning).toBeInZone('hand');
                expect(context.chipTheTeacupGentleSoul).toBeInZone('hand');
                expect(context.cinderellaBallroomSensation).toBeInZone('hand');
                expect(context.cobraBubblesJustASocialWorker).toBeInZone('hand');
                expect(context.donaldDuckDeepseaDiver).toBeInZone('hand');
                expect(context.drFacilierSavvyOpportunist).toBeInZone('hand');
                expect(context.dukeWeaseltonSmalltimeCrook).toBeInZone('hand');
                expect(context.eliLaBouffBigDaddy).toBeInZone('hand');
                expect(context.elsaGlovesOff).toBeInZone('hand');
                expect(context.eudoraAccomplishedSeamstress).toBeInZone('hand');
                expect(context.fairyGodmotherHereToHelp).toBeInZone('hand');
                expect(context.feliciaAlwaysHungry).toBeInZone('hand');
                expect(context.fidgetRatigansHenchman).toBeInZone('hand');
                expect(context.flynnRiderConfidentVagabond).toBeInZone('hand');
                expect(context.gastonBaritoneBully).toBeInZone('hand');
                expect(context.goofyKnightForADay).toBeInZone('hand');
                expect(context.happyGoodnatured).toBeInZone('hand');
                expect(context.herculesDivineHero).toBeInZone('hand');
                expect(context.herculesHeroInTraining).toBeInZone('hand');
                expect(context.littleJohnLoyalFriend).toBeInZone('hand');
                expect(context.lumiereHotheadedCandelabra).toBeInZone('hand');
                expect(context.minnieMouseStylishSurfer).toBeInZone('hand');
                expect(context.minnieMouseZippingAround).toBeInZone('hand');
                expect(context.mulanFreeSpirit).toBeInZone('hand');
                expect(context.mulanSoldierInTraining).toBeInZone('hand');
                expect(context.owlLogicalLecturer).toBeInZone('hand');
                expect(context.pachaVillageLeader).toBeInZone('hand');
                expect(context.pigletVerySmallAnimal).toBeInZone('hand');
                expect(context.pinocchioStarAttraction).toBeInZone('hand');
                expect(context.princeCharmingHeirToTheThrone).toBeInZone('hand');
                expect(context.princeNaveenPennilessRoyal).toBeInZone('hand');
                expect(context.queenOfHeartsImpulsiveRuler).toBeInZone('hand');
                expect(context.rabbitReluctantHost).toBeInZone('hand');
                expect(context.ratiganCriminalMastermind).toBeInZone('hand');
                expect(context.rayEasygoingFirefly).toBeInZone('hand');
                expect(context.rayaWarriorOfKumandra).toBeInZone('hand');
                expect(context.theNokkWaterSpirit).toBeInZone('hand');
                expect(context.thePrinceNeverGivesUp).toBeInZone('hand');
                expect(context.theQueenRegalMonarch).toBeInZone('hand');
                expect(context.tianaDiligentWaitress).toBeInZone('hand');
                expect(context.tianaTruePrincess).toBeInZone('hand');
                expect(context.tukTukWreckingBall).toBeInZone('hand');
                expect(context.viranaFangChief).toBeInZone('hand');
                expect(context.winnieThePoohHunnyWizard).toBeInZone('hand');
                expect(context.yzmaWithoutBeautySleep).toBeInZone('hand');
            });
        });
    });
});
