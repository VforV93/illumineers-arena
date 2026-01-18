describe('03_INK Vanilla Characters', function() {
    integration(function(contextRef) {
        describe('All vanilla characters should be recognized by the game engine', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: [
                            'billy bones_keeper of the map',
                            'chief tui_proud of motunui',
                            'della duck_unstoppable mom',
                            'dewey_showy nephew',
                            'don karnage_prince of pirates',
                            'eeyore_overstuffed donkey',
                            'genie_cramped in the lamp',
                            'helga sinclair_right-hand woman',
                            'iago_pretty polly',
                            'jim hawkins_thrill seeker',
                            'joshua sweet_the doctor',
                            'kida_atlantean',
                            'kida_royal warrior',
                            'king louie_bandleader',
                            'kit cloudkicker_navigator',
                            'kit cloudkicker_spunky bear cub',
                            'lena sabrewing_rebellious teenager',
                            'louie_chill nephew',
                            'magica de spell_ambitious witch',
                            'milo thatch_clever cartographer',
                            'miss bianca_rescue aid society agent',
                            'moana_undeterred voyager',
                            'mr. snoops_inept businessman',
                            'mufasa_champion of the pride lands',
                            'nala_fierce friend',
                            'nani_protective sister',
                            'nutsy_vulture henchman',
                            'orville_ace pilot',
                            'pluto_mickey\'s clever friend',
                            'robin hood_beloved outlaw',
                            'robin hood_daydreamer',
                            'rolly_hungry pup',
                            'simba_scrappy cub',
                            'sir hiss_aggravating asp',
                            'skippy_energetic rabbit',
                            'starkey_devious pirate',
                            'stitch_little rocket',
                            'the firebird_force of destruction',
                            'the queen_hateful rival',
                            'webby vanderquack_enthusiastic duck',
                            'wendy darling_authority on peter pan',
                            'wendy darling_talented sailor'
                        ]
                    }
                });
            });

            it('should load all vanilla characters without errors', function () {
                const { context } = contextRef;

                // Verify all cards are loaded and accessible
                expect(context.billyBonesKeeperOfTheMap).toBeDefined();
                expect(context.chiefTuiProudOfMotunui).toBeDefined();
                expect(context.dellaDuckUnstoppableMom).toBeDefined();
                expect(context.deweyShowyNephew).toBeDefined();
                expect(context.donKarnagePrinceOfPirates).toBeDefined();
                expect(context.eeyoreOverstuffedDonkey).toBeDefined();
                expect(context.genieCrampedInTheLamp).toBeDefined();
                expect(context.helgaSinclairRighthandWoman).toBeDefined();
                expect(context.iagoPrettyPolly).toBeDefined();
                expect(context.jimHawkinsThrillSeeker).toBeDefined();
                expect(context.joshuaSweetTheDoctor).toBeDefined();
                expect(context.kidaAtlantean).toBeDefined();
                expect(context.kidaRoyalWarrior).toBeDefined();
                expect(context.kingLouieBandleader).toBeDefined();
                expect(context.kitCloudkickerNavigator).toBeDefined();
                expect(context.kitCloudkickerSpunkyBearCub).toBeDefined();
                expect(context.lenaSabrewingRebelliousTeenager).toBeDefined();
                expect(context.louieChillNephew).toBeDefined();
                expect(context.magicaDeSpellAmbitiousWitch).toBeDefined();
                expect(context.miloThatchCleverCartographer).toBeDefined();
                expect(context.missBiancaRescueAidSocietyAgent).toBeDefined();
                expect(context.moanaUndeterredVoyager).toBeDefined();
                expect(context.mrSnoopsIneptBusinessman).toBeDefined();
                expect(context.mufasaChampionOfThePrideLands).toBeDefined();
                expect(context.nalaFierceFriend).toBeDefined();
                expect(context.naniProtectiveSister).toBeDefined();
                expect(context.nutsyVultureHenchman).toBeDefined();
                expect(context.orvilleAcePilot).toBeDefined();
                expect(context.plutoMickeysCleverFriend).toBeDefined();
                expect(context.robinHoodBelovedOutlaw).toBeDefined();
                expect(context.robinHoodDaydreamer).toBeDefined();
                expect(context.rollyHungryPup).toBeDefined();
                expect(context.simbaScrappyCub).toBeDefined();
                expect(context.sirHissAggravatingAsp).toBeDefined();
                expect(context.skippyEnergeticRabbit).toBeDefined();
                expect(context.starkeyDeviousPirate).toBeDefined();
                expect(context.stitchLittleRocket).toBeDefined();
                expect(context.theFirebirdForceOfDestruction).toBeDefined();
                expect(context.theQueenHatefulRival).toBeDefined();
                expect(context.webbyVanderquackEnthusiasticDuck).toBeDefined();
                expect(context.wendyDarlingAuthorityOnPeterPan).toBeDefined();
                expect(context.wendyDarlingTalentedSailor).toBeDefined();

                // Verify all cards are in hand
                expect(context.billyBonesKeeperOfTheMap).toBeInZone('hand');
                expect(context.chiefTuiProudOfMotunui).toBeInZone('hand');
                expect(context.dellaDuckUnstoppableMom).toBeInZone('hand');
                expect(context.deweyShowyNephew).toBeInZone('hand');
                expect(context.donKarnagePrinceOfPirates).toBeInZone('hand');
                expect(context.eeyoreOverstuffedDonkey).toBeInZone('hand');
                expect(context.genieCrampedInTheLamp).toBeInZone('hand');
                expect(context.helgaSinclairRighthandWoman).toBeInZone('hand');
                expect(context.iagoPrettyPolly).toBeInZone('hand');
                expect(context.jimHawkinsThrillSeeker).toBeInZone('hand');
                expect(context.joshuaSweetTheDoctor).toBeInZone('hand');
                expect(context.kidaAtlantean).toBeInZone('hand');
                expect(context.kidaRoyalWarrior).toBeInZone('hand');
                expect(context.kingLouieBandleader).toBeInZone('hand');
                expect(context.kitCloudkickerNavigator).toBeInZone('hand');
                expect(context.kitCloudkickerSpunkyBearCub).toBeInZone('hand');
                expect(context.lenaSabrewingRebelliousTeenager).toBeInZone('hand');
                expect(context.louieChillNephew).toBeInZone('hand');
                expect(context.magicaDeSpellAmbitiousWitch).toBeInZone('hand');
                expect(context.miloThatchCleverCartographer).toBeInZone('hand');
                expect(context.missBiancaRescueAidSocietyAgent).toBeInZone('hand');
                expect(context.moanaUndeterredVoyager).toBeInZone('hand');
                expect(context.mrSnoopsIneptBusinessman).toBeInZone('hand');
                expect(context.mufasaChampionOfThePrideLands).toBeInZone('hand');
                expect(context.nalaFierceFriend).toBeInZone('hand');
                expect(context.naniProtectiveSister).toBeInZone('hand');
                expect(context.nutsyVultureHenchman).toBeInZone('hand');
                expect(context.orvilleAcePilot).toBeInZone('hand');
                expect(context.plutoMickeysCleverFriend).toBeInZone('hand');
                expect(context.robinHoodBelovedOutlaw).toBeInZone('hand');
                expect(context.robinHoodDaydreamer).toBeInZone('hand');
                expect(context.rollyHungryPup).toBeInZone('hand');
                expect(context.simbaScrappyCub).toBeInZone('hand');
                expect(context.sirHissAggravatingAsp).toBeInZone('hand');
                expect(context.skippyEnergeticRabbit).toBeInZone('hand');
                expect(context.starkeyDeviousPirate).toBeInZone('hand');
                expect(context.stitchLittleRocket).toBeInZone('hand');
                expect(context.theFirebirdForceOfDestruction).toBeInZone('hand');
                expect(context.theQueenHatefulRival).toBeInZone('hand');
                expect(context.webbyVanderquackEnthusiasticDuck).toBeInZone('hand');
                expect(context.wendyDarlingAuthorityOnPeterPan).toBeInZone('hand');
                expect(context.wendyDarlingTalentedSailor).toBeInZone('hand');
            });
        });
    });
});
