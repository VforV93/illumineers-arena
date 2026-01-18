describe('01_TFC Vanilla Characters', function() {
    integration(function(contextRef) {
        describe('All vanilla characters should be recognized by the game engine', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        inkwell: [],
                        hand: [
                            'abu_mischievous monkey',
                            'aladdin_cornered swordsman',
                            'aladdin_prince ali',
                            'archimedes_highly educated owl',
                            'aurora_regal princess',
                            'captain hook_forceful duelist',
                            'captain_colonel\'s lieutenant',
                            'cerberus_three-headed dog',
                            'chief tui_respected leader',
                            'donald duck_boisterous fowl',
                            'donald duck_strutting his stuff',
                            'dr. facilier_charlatan',
                            'duke of weselton_opportunistic official',
                            'elsa_queen regent',
                            'flounder_voice of reason',
                            'gaston_arrogant hunter',
                            'genie_the ever impressive',
                            'goofy_daredevil',
                            'goons_maleficent\'s underlings',
                            'hans_scheming prince',
                            'heihei_boat snack',
                            'hercules_true hero',
                            'horace_no-good scoundrel',
                            'jafar_wicked sorcerer',
                            'jasmine_disguised',
                            'jumba jookiba_renegade scientist',
                            'kristoff_official ice master',
                            'kronk_right-hand man',
                            'lilo_galactic hero',
                            'lilo_making a wish',
                            'maleficent_biding her time',
                            'maleficent_sinister visitor',
                            'maleficent_uninvited',
                            'maui_demigod',
                            'maui_hero to all',
                            'maximus_palace horse',
                            'merlin_self-appointed mentor',
                            'mickey mouse_brave little tailor',
                            'mickey mouse_steamboat pilot',
                            'mickey mouse_true friend',
                            'minnie mouse_always classy',
                            'minnie mouse_beloved princess',
                            'mr. smee_loyal first mate',
                            'mufasa_king of the pride lands',
                            'olaf_friendly snowman',
                            'peter pan_fearless fighter',
                            'peter pan_never landing',
                            'philoctetes_trainer of heroes',
                            'pongo_ol\' rascal',
                            'prince eric_dashing and brave',
                            'pumbaa_friendly warthog',
                            'rafiki_mysterious sage',
                            'scar_fiery usurper',
                            'sebastian_court composer',
                            'sergeant tibbs_courageous cat',
                            'simba_protective cub',
                            'stitch_abomination',
                            'stitch_new dog',
                            'sven_official ice deliverer',
                            'tamatoa_drab little crab',
                            'te ka_the burning one',
                            'the wardrobe_belle\'s confidant',
                            'tigger_wonderful thing',
                            'triton_the sea king',
                            'zeus_god of lightning'
                        ]
                    }
                });
            });

            it('should load all vanilla characters without errors', function () {
                const { context } = contextRef;

                // Verify all cards are loaded and accessible
                expect(context.abuMischievousMonkey).toBeDefined();
                expect(context.aladdinCorneredSwordsman).toBeDefined();
                expect(context.aladdinPrinceAli).toBeDefined();
                expect(context.archimedesHighlyEducatedOwl).toBeDefined();
                expect(context.auroraRegalPrincess).toBeDefined();
                expect(context.captainHookForcefulDuelist).toBeDefined();
                expect(context.captainColonelsLieutenant).toBeDefined();
                expect(context.cerberusThreeheadedDog).toBeDefined();
                expect(context.chiefTuiRespectedLeader).toBeDefined();
                expect(context.donaldDuckBoisterousFowl).toBeDefined();
                expect(context.donaldDuckStruttingHisStuff).toBeDefined();
                expect(context.drFacilierCharlatan).toBeDefined();
                expect(context.dukeOfWeseltonOpportunisticOfficial).toBeDefined();
                expect(context.elsaQueenRegent).toBeDefined();
                expect(context.flounderVoiceOfReason).toBeDefined();
                expect(context.gastonArrogantHunter).toBeDefined();
                expect(context.genieTheEverImpressive).toBeDefined();
                expect(context.goofyDaredevil).toBeDefined();
                expect(context.goonsMaleficentsUnderlings).toBeDefined();
                expect(context.hansSchemingPrince).toBeDefined();
                expect(context.heiheiBoatSnack).toBeDefined();
                expect(context.herculesTrueHero).toBeDefined();
                expect(context.horaceNogoodScoundrel).toBeDefined();
                expect(context.jafarWickedSorcerer).toBeDefined();
                expect(context.jasmineDisguised).toBeDefined();
                expect(context.jumbaJookibaRenegadeScientist).toBeDefined();
                expect(context.kristoffOfficialIceMaster).toBeDefined();
                expect(context.kronkRighthandMan).toBeDefined();
                expect(context.liloGalacticHero).toBeDefined();
                expect(context.liloMakingAWish).toBeDefined();
                expect(context.maleficentBidingHerTime).toBeDefined();
                expect(context.maleficentSinisterVisitor).toBeDefined();
                expect(context.maleficentUninvited).toBeDefined();
                expect(context.mauiDemigod).toBeDefined();
                expect(context.mauiHeroToAll).toBeDefined();
                expect(context.maximusPalaceHorse).toBeDefined();
                expect(context.merlinSelfappointedMentor).toBeDefined();
                expect(context.mickeyMouseBraveLittleTailor).toBeDefined();
                expect(context.mickeyMouseSteamboatPilot).toBeDefined();
                expect(context.mickeyMouseTrueFriend).toBeDefined();
                expect(context.minnieMouseAlwaysClassy).toBeDefined();
                expect(context.minnieMouseBelovedPrincess).toBeDefined();
                expect(context.mrSmeeLoyalFirstMate).toBeDefined();
                expect(context.mufasaKingOfThePrideLands).toBeDefined();
                expect(context.olafFriendlySnowman).toBeDefined();
                expect(context.peterPanFearlessFighter).toBeDefined();
                expect(context.peterPanNeverLanding).toBeDefined();
                expect(context.philoctetesTrainerOfHeroes).toBeDefined();
                expect(context.pongoOlRascal).toBeDefined();
                expect(context.princeEricDashingAndBrave).toBeDefined();
                expect(context.pumbaaFriendlyWarthog).toBeDefined();
                expect(context.rafikiMysteriousSage).toBeDefined();
                expect(context.scarFieryUsurper).toBeDefined();
                expect(context.sebastianCourtComposer).toBeDefined();
                expect(context.sergeantTibbsCourageousCat).toBeDefined();
                expect(context.simbaProtectiveCub).toBeDefined();
                expect(context.stitchAbomination).toBeDefined();
                expect(context.stitchNewDog).toBeDefined();
                expect(context.svenOfficialIceDeliverer).toBeDefined();
                expect(context.tamatoaDrabLittleCrab).toBeDefined();
                expect(context.teKaTheBurningOne).toBeDefined();
                expect(context.theWardrobeBellesConfidant).toBeDefined();
                expect(context.tiggerWonderfulThing).toBeDefined();
                expect(context.tritonTheSeaKing).toBeDefined();
                expect(context.zeusGodOfLightning).toBeDefined();

                // Verify all cards are in hand
                expect(context.abuMischievousMonkey).toBeInZone('hand');
                expect(context.aladdinCorneredSwordsman).toBeInZone('hand');
                expect(context.aladdinPrinceAli).toBeInZone('hand');
                expect(context.archimedesHighlyEducatedOwl).toBeInZone('hand');
                expect(context.auroraRegalPrincess).toBeInZone('hand');
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.captainColonelsLieutenant).toBeInZone('hand');
                expect(context.cerberusThreeheadedDog).toBeInZone('hand');
                expect(context.chiefTuiRespectedLeader).toBeInZone('hand');
                expect(context.donaldDuckBoisterousFowl).toBeInZone('hand');
                expect(context.donaldDuckStruttingHisStuff).toBeInZone('hand');
                expect(context.drFacilierCharlatan).toBeInZone('hand');
                expect(context.dukeOfWeseltonOpportunisticOfficial).toBeInZone('hand');
                expect(context.elsaQueenRegent).toBeInZone('hand');
                expect(context.flounderVoiceOfReason).toBeInZone('hand');
                expect(context.gastonArrogantHunter).toBeInZone('hand');
                expect(context.genieTheEverImpressive).toBeInZone('hand');
                expect(context.goofyDaredevil).toBeInZone('hand');
                expect(context.goonsMaleficentsUnderlings).toBeInZone('hand');
                expect(context.hansSchemingPrince).toBeInZone('hand');
                expect(context.heiheiBoatSnack).toBeInZone('hand');
                expect(context.herculesTrueHero).toBeInZone('hand');
                expect(context.horaceNogoodScoundrel).toBeInZone('hand');
                expect(context.jafarWickedSorcerer).toBeInZone('hand');
                expect(context.jasmineDisguised).toBeInZone('hand');
                expect(context.jumbaJookibaRenegadeScientist).toBeInZone('hand');
                expect(context.kristoffOfficialIceMaster).toBeInZone('hand');
                expect(context.kronkRighthandMan).toBeInZone('hand');
                expect(context.liloGalacticHero).toBeInZone('hand');
                expect(context.liloMakingAWish).toBeInZone('hand');
                expect(context.maleficentBidingHerTime).toBeInZone('hand');
                expect(context.maleficentSinisterVisitor).toBeInZone('hand');
                expect(context.maleficentUninvited).toBeInZone('hand');
                expect(context.mauiDemigod).toBeInZone('hand');
                expect(context.mauiHeroToAll).toBeInZone('hand');
                expect(context.maximusPalaceHorse).toBeInZone('hand');
                expect(context.merlinSelfappointedMentor).toBeInZone('hand');
                expect(context.mickeyMouseBraveLittleTailor).toBeInZone('hand');
                expect(context.mickeyMouseSteamboatPilot).toBeInZone('hand');
                expect(context.mickeyMouseTrueFriend).toBeInZone('hand');
                expect(context.minnieMouseAlwaysClassy).toBeInZone('hand');
                expect(context.minnieMouseBelovedPrincess).toBeInZone('hand');
                expect(context.mrSmeeLoyalFirstMate).toBeInZone('hand');
                expect(context.mufasaKingOfThePrideLands).toBeInZone('hand');
                expect(context.olafFriendlySnowman).toBeInZone('hand');
                expect(context.peterPanFearlessFighter).toBeInZone('hand');
                expect(context.peterPanNeverLanding).toBeInZone('hand');
                expect(context.philoctetesTrainerOfHeroes).toBeInZone('hand');
                expect(context.pongoOlRascal).toBeInZone('hand');
                expect(context.princeEricDashingAndBrave).toBeInZone('hand');
                expect(context.pumbaaFriendlyWarthog).toBeInZone('hand');
                expect(context.rafikiMysteriousSage).toBeInZone('hand');
                expect(context.scarFieryUsurper).toBeInZone('hand');
                expect(context.sebastianCourtComposer).toBeInZone('hand');
                expect(context.sergeantTibbsCourageousCat).toBeInZone('hand');
                expect(context.simbaProtectiveCub).toBeInZone('hand');
                expect(context.stitchAbomination).toBeInZone('hand');
                expect(context.stitchNewDog).toBeInZone('hand');
                expect(context.svenOfficialIceDeliverer).toBeInZone('hand');
                expect(context.tamatoaDrabLittleCrab).toBeInZone('hand');
                expect(context.teKaTheBurningOne).toBeInZone('hand');
                expect(context.theWardrobeBellesConfidant).toBeInZone('hand');
                expect(context.tiggerWonderfulThing).toBeInZone('hand');
                expect(context.tritonTheSeaKing).toBeInZone('hand');
                expect(context.zeusGodOfLightning).toBeInZone('hand');
            });
        });
    });
});
