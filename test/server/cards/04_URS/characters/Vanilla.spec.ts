describe('04_URS Vanilla Characters', function() {
    integration(function(contextRef) {
        describe('All vanilla characters should be recognized by the game engine', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: [
                            'agustin madrigal_clumsy dad',
                            'aladdin_resolute swordsman',
                            'antonio madrigal_animal expert',
                            'arges_the cyclops',
                            'ariel_singing mermaid',
                            'aurora_tranquil princess',
                            'beast_thick-skinned',
                            'benja_bold uniter',
                            'chien-po_imperial soldier',
                            'daisy duck_lovely lady',
                            'donald duck_musketeer soldier',
                            'fa li_mulan\'s mother',
                            'flotsam & jetsam_entangling eels',
                            'félix madrigal_fun-loving family man',
                            'gus_champion of cheese',
                            'hades_meticulous plotter',
                            'hercules_beloved hero',
                            'hercules_clumsy kid',
                            'hercules_daring demigod',
                            'john silver_terror of the realm',
                            'khan_beloved steed',
                            'li shang_general\'s son',
                            'li shang_imperial captain',
                            'luisa madrigal_magically strong one',
                            'magic broom_lively sweeper',
                            'magical maid_feather duster',
                            'mirabel madrigal_prophecy finder',
                            'mulan_armored fighter',
                            'mulan_injured soldier',
                            'nessus_river guardian',
                            'olaf_trusting companion',
                            'pain_immortal sidekick',
                            'pegasus_flying steed',
                            'pegasus_gift for hercules',
                            'pete_rotten guy',
                            'pico_helpful toucan',
                            'prince eric_seafaring prince',
                            'sisu_wise friend',
                            'stitch_alien dancer',
                            'tick-tock_ever-present pursuer',
                            'tong_survivor',
                            'tor_florist',
                            'tuk tuk_curious partner',
                            'ursula_mad sea witch',
                            'ursula_vanessa',
                            'yao_imperial soldier'
                        ]
                    }
                });
            });

            it('should load all vanilla characters without errors', function () {
                const { context } = contextRef;

                // Verify all cards are loaded and accessible
                expect(context.agustinMadrigalClumsyDad).toBeDefined();
                expect(context.aladdinResoluteSwordsman).toBeDefined();
                expect(context.antonioMadrigalAnimalExpert).toBeDefined();
                expect(context.argesTheCyclops).toBeDefined();
                expect(context.arielSingingMermaid).toBeDefined();
                expect(context.auroraTranquilPrincess).toBeDefined();
                expect(context.beastThickskinned).toBeDefined();
                expect(context.benjaBoldUniter).toBeDefined();
                expect(context.chienpoImperialSoldier).toBeDefined();
                expect(context.daisyDuckLovelyLady).toBeDefined();
                expect(context.donaldDuckMusketeerSoldier).toBeDefined();
                expect(context.faLiMulansMother).toBeDefined();
                expect(context.flotsamJetsamEntanglingEels).toBeDefined();
                expect(context.félixMadrigalFunlovingFamilyMan).toBeDefined();
                expect(context.gusChampionOfCheese).toBeDefined();
                expect(context.hadesMeticulousPlotter).toBeDefined();
                expect(context.herculesBelovedHero).toBeDefined();
                expect(context.herculesClumsyKid).toBeDefined();
                expect(context.herculesDaringDemigod).toBeDefined();
                expect(context.johnSilverTerrorOfTheRealm).toBeDefined();
                expect(context.khanBelovedSteed).toBeDefined();
                expect(context.liShangGeneralsSon).toBeDefined();
                expect(context.liShangImperialCaptain).toBeDefined();
                expect(context.luisaMadrigalMagicallyStrongOne).toBeDefined();
                expect(context.magicBroomLivelySweeper).toBeDefined();
                expect(context.magicalMaidFeatherDuster).toBeDefined();
                expect(context.mirabelMadrigalProphecyFinder).toBeDefined();
                expect(context.mulanArmoredFighter).toBeDefined();
                expect(context.mulanInjuredSoldier).toBeDefined();
                expect(context.nessusRiverGuardian).toBeDefined();
                expect(context.olafTrustingCompanion).toBeDefined();
                expect(context.painImmortalSidekick).toBeDefined();
                expect(context.pegasusFlyingSteed).toBeDefined();
                expect(context.pegasusGiftForHercules).toBeDefined();
                expect(context.peteRottenGuy).toBeDefined();
                expect(context.picoHelpfulToucan).toBeDefined();
                expect(context.princeEricSeafaringPrince).toBeDefined();
                expect(context.sisuWiseFriend).toBeDefined();
                expect(context.stitchAlienDancer).toBeDefined();
                expect(context.ticktockEverpresentPursuer).toBeDefined();
                expect(context.tongSurvivor).toBeDefined();
                expect(context.torFlorist).toBeDefined();
                expect(context.tukTukCuriousPartner).toBeDefined();
                expect(context.ursulaMadSeaWitch).toBeDefined();
                expect(context.ursulaVanessa).toBeDefined();
                expect(context.yaoImperialSoldier).toBeDefined();

                // Verify all cards are in hand
                expect(context.agustinMadrigalClumsyDad).toBeInZone('hand');
                expect(context.aladdinResoluteSwordsman).toBeInZone('hand');
                expect(context.antonioMadrigalAnimalExpert).toBeInZone('hand');
                expect(context.argesTheCyclops).toBeInZone('hand');
                expect(context.arielSingingMermaid).toBeInZone('hand');
                expect(context.auroraTranquilPrincess).toBeInZone('hand');
                expect(context.beastThickskinned).toBeInZone('hand');
                expect(context.benjaBoldUniter).toBeInZone('hand');
                expect(context.chienpoImperialSoldier).toBeInZone('hand');
                expect(context.daisyDuckLovelyLady).toBeInZone('hand');
                expect(context.donaldDuckMusketeerSoldier).toBeInZone('hand');
                expect(context.faLiMulansMother).toBeInZone('hand');
                expect(context.flotsamJetsamEntanglingEels).toBeInZone('hand');
                expect(context.félixMadrigalFunlovingFamilyMan).toBeInZone('hand');
                expect(context.gusChampionOfCheese).toBeInZone('hand');
                expect(context.hadesMeticulousPlotter).toBeInZone('hand');
                expect(context.herculesBelovedHero).toBeInZone('hand');
                expect(context.herculesClumsyKid).toBeInZone('hand');
                expect(context.herculesDaringDemigod).toBeInZone('hand');
                expect(context.johnSilverTerrorOfTheRealm).toBeInZone('hand');
                expect(context.khanBelovedSteed).toBeInZone('hand');
                expect(context.liShangGeneralsSon).toBeInZone('hand');
                expect(context.liShangImperialCaptain).toBeInZone('hand');
                expect(context.luisaMadrigalMagicallyStrongOne).toBeInZone('hand');
                expect(context.magicBroomLivelySweeper).toBeInZone('hand');
                expect(context.magicalMaidFeatherDuster).toBeInZone('hand');
                expect(context.mirabelMadrigalProphecyFinder).toBeInZone('hand');
                expect(context.mulanArmoredFighter).toBeInZone('hand');
                expect(context.mulanInjuredSoldier).toBeInZone('hand');
                expect(context.nessusRiverGuardian).toBeInZone('hand');
                expect(context.olafTrustingCompanion).toBeInZone('hand');
                expect(context.painImmortalSidekick).toBeInZone('hand');
                expect(context.pegasusFlyingSteed).toBeInZone('hand');
                expect(context.pegasusGiftForHercules).toBeInZone('hand');
                expect(context.peteRottenGuy).toBeInZone('hand');
                expect(context.picoHelpfulToucan).toBeInZone('hand');
                expect(context.princeEricSeafaringPrince).toBeInZone('hand');
                expect(context.sisuWiseFriend).toBeInZone('hand');
                expect(context.stitchAlienDancer).toBeInZone('hand');
                expect(context.ticktockEverpresentPursuer).toBeInZone('hand');
                expect(context.tongSurvivor).toBeInZone('hand');
                expect(context.torFlorist).toBeInZone('hand');
                expect(context.tukTukCuriousPartner).toBeInZone('hand');
                expect(context.ursulaMadSeaWitch).toBeInZone('hand');
                expect(context.ursulaVanessa).toBeInZone('hand');
                expect(context.yaoImperialSoldier).toBeInZone('hand');
            });
        });
    });
});
