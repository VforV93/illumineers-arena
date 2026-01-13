describe('10_WHI Vanilla Characters', function() {
    integration(function(contextRef) {
        describe('All vanilla characters should be recognized by the game engine', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: [
                            'anna_making snow plans',
                            'bagheera_cautious explorer',
                            'baloo_friend and guardian',
                            'baloo_laid-back bear',
                            'big nose_lovesick poet',
                            'black heron_real bad egg',
                            'cauldron born_mindless horde',
                            'chef louis_in over his head',
                            'clawhauser_donut detective',
                            'creeper_loyal lackey',
                            'cri-kee_good luck charm',
                            'daisy duck_ghost finder',
                            'diablo_watchful raven',
                            'eilonwy_princess of llyr',
                            'flotsam_slippery as an eel',
                            'francine_eyeing the evidence',
                            'genie_investigative mind',
                            'headless manhorse_manny',
                            'hermes_harried messenger',
                            'higgins_undercover officer',
                            'hook hand_unexpectedly friendly',
                            'iago_stompin\' mad',
                            'inspector tezuka_resolute officer',
                            'kaa_secretive snake',
                            'kaa_suspicious serpent',
                            'katrina van tassel_rosy-cheeked lass',
                            'li shang_seasoned strategist',
                            'mayor winddancer_actor-turned-politician',
                            'mrs. beakley_former s.h.u.s.h. agent',
                            'mushu_braggin\' dragon',
                            'nick wilde_sly fox sleuth',
                            'penumbra_moon alien',
                            'peter pan_high flyer',
                            'rajah_devoted protector',
                            'scuttle_birdbrained',
                            'sebastian_loyal crab',
                            'shanti_village girl',
                            'shere khan_keen-eyed hunter',
                            'the headless horseman_relentless spirit',
                            'the horned king_heartless devil',
                            'the sultan_playful monarch',
                            'tinker bell_fancy footwork',
                            'violet sabrewing_senior junior woodchuck'
                        ]
                    }
                });
            });

            it('should load all vanilla characters without errors', function () {
                const { context } = contextRef;

                // Verify all cards are loaded and accessible
                expect(context.annaMakingSnowPlans).toBeDefined();
                expect(context.bagheeraCautiousExplorer).toBeDefined();
                expect(context.balooFriendAndGuardian).toBeDefined();
                expect(context.balooLaidbackBear).toBeDefined();
                expect(context.bigNoseLovesickPoet).toBeDefined();
                expect(context.blackHeronRealBadEgg).toBeDefined();
                expect(context.cauldronBornMindlessHorde).toBeDefined();
                expect(context.chefLouisInOverHisHead).toBeDefined();
                expect(context.clawhauserDonutDetective).toBeDefined();
                expect(context.creeperLoyalLackey).toBeDefined();
                expect(context.crikeeGoodLuckCharm).toBeDefined();
                expect(context.daisyDuckGhostFinder).toBeDefined();
                expect(context.diabloWatchfulRaven).toBeDefined();
                expect(context.eilonwyPrincessOfLlyr).toBeDefined();
                expect(context.flotsamSlipperyAsAnEel).toBeDefined();
                expect(context.francineEyeingTheEvidence).toBeDefined();
                expect(context.genieInvestigativeMind).toBeDefined();
                expect(context.headlessManhorseManny).toBeDefined();
                expect(context.hermesHarriedMessenger).toBeDefined();
                expect(context.higginsUndercoverOfficer).toBeDefined();
                expect(context.hookHandUnexpectedlyFriendly).toBeDefined();
                expect(context.iagoStompinMad).toBeDefined();
                expect(context.inspectorTezukaResoluteOfficer).toBeDefined();
                expect(context.kaaSecretiveSnake).toBeDefined();
                expect(context.kaaSuspiciousSerpent).toBeDefined();
                expect(context.katrinaVanTasselRosycheekedLass).toBeDefined();
                expect(context.liShangSeasonedStrategist).toBeDefined();
                expect(context.mayorWinddancerActorturnedpolitician).toBeDefined();
                expect(context.mrsBeakleyFormerShushAgent).toBeDefined();
                expect(context.mushuBragginDragon).toBeDefined();
                expect(context.nickWildeSlyFoxSleuth).toBeDefined();
                expect(context.penumbraMoonAlien).toBeDefined();
                expect(context.peterPanHighFlyer).toBeDefined();
                expect(context.rajahDevotedProtector).toBeDefined();
                expect(context.scuttleBirdbrained).toBeDefined();
                expect(context.sebastianLoyalCrab).toBeDefined();
                expect(context.shantiVillageGirl).toBeDefined();
                expect(context.shereKhanKeeneyedHunter).toBeDefined();
                expect(context.theHeadlessHorsemanRelentlessSpirit).toBeDefined();
                expect(context.theHornedKingHeartlessDevil).toBeDefined();
                expect(context.theSultanPlayfulMonarch).toBeDefined();
                expect(context.tinkerBellFancyFootwork).toBeDefined();
                expect(context.violetSabrewingSeniorJuniorWoodchuck).toBeDefined();

                // Verify all cards are in hand
                expect(context.annaMakingSnowPlans).toBeInZone('hand');
                expect(context.bagheeraCautiousExplorer).toBeInZone('hand');
                expect(context.balooFriendAndGuardian).toBeInZone('hand');
                expect(context.balooLaidbackBear).toBeInZone('hand');
                expect(context.bigNoseLovesickPoet).toBeInZone('hand');
                expect(context.blackHeronRealBadEgg).toBeInZone('hand');
                expect(context.cauldronBornMindlessHorde).toBeInZone('hand');
                expect(context.chefLouisInOverHisHead).toBeInZone('hand');
                expect(context.clawhauserDonutDetective).toBeInZone('hand');
                expect(context.creeperLoyalLackey).toBeInZone('hand');
                expect(context.crikeeGoodLuckCharm).toBeInZone('hand');
                expect(context.daisyDuckGhostFinder).toBeInZone('hand');
                expect(context.diabloWatchfulRaven).toBeInZone('hand');
                expect(context.eilonwyPrincessOfLlyr).toBeInZone('hand');
                expect(context.flotsamSlipperyAsAnEel).toBeInZone('hand');
                expect(context.francineEyeingTheEvidence).toBeInZone('hand');
                expect(context.genieInvestigativeMind).toBeInZone('hand');
                expect(context.headlessManhorseManny).toBeInZone('hand');
                expect(context.hermesHarriedMessenger).toBeInZone('hand');
                expect(context.higginsUndercoverOfficer).toBeInZone('hand');
                expect(context.hookHandUnexpectedlyFriendly).toBeInZone('hand');
                expect(context.iagoStompinMad).toBeInZone('hand');
                expect(context.inspectorTezukaResoluteOfficer).toBeInZone('hand');
                expect(context.kaaSecretiveSnake).toBeInZone('hand');
                expect(context.kaaSuspiciousSerpent).toBeInZone('hand');
                expect(context.katrinaVanTasselRosycheekedLass).toBeInZone('hand');
                expect(context.liShangSeasonedStrategist).toBeInZone('hand');
                expect(context.mayorWinddancerActorturnedpolitician).toBeInZone('hand');
                expect(context.mrsBeakleyFormerShushAgent).toBeInZone('hand');
                expect(context.mushuBragginDragon).toBeInZone('hand');
                expect(context.nickWildeSlyFoxSleuth).toBeInZone('hand');
                expect(context.penumbraMoonAlien).toBeInZone('hand');
                expect(context.peterPanHighFlyer).toBeInZone('hand');
                expect(context.rajahDevotedProtector).toBeInZone('hand');
                expect(context.scuttleBirdbrained).toBeInZone('hand');
                expect(context.sebastianLoyalCrab).toBeInZone('hand');
                expect(context.shantiVillageGirl).toBeInZone('hand');
                expect(context.shereKhanKeeneyedHunter).toBeInZone('hand');
                expect(context.theHeadlessHorsemanRelentlessSpirit).toBeInZone('hand');
                expect(context.theHornedKingHeartlessDevil).toBeInZone('hand');
                expect(context.theSultanPlayfulMonarch).toBeInZone('hand');
                expect(context.tinkerBellFancyFootwork).toBeInZone('hand');
                expect(context.violetSabrewingSeniorJuniorWoodchuck).toBeInZone('hand');
            });
        });
    });
});
