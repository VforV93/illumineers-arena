describe('07_ARI Vanilla Characters', function() {
    integration(function(contextRef) {
        describe('All vanilla characters should be recognized by the game engine', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: [
                            'akela_wolf pack elder',
                            'berlioz_mischievous kitten',
                            'bolt_dependable friend',
                            'denahi_impatient hunter',
                            'diablo_spiteful raven',
                            'drizella_spoiled stepsister',
                            'duchess_elegant feline',
                            'edgar balthazar_ambitious butler',
                            'gaetan moliere_the mole',
                            'heihei_rambling rooster',
                            'iago_giant spectral parrot',
                            'kashekim_ancient ruler',
                            'king stefan_new father',
                            'koda_smallish bear',
                            'lady kluck_protective confidant',
                            'mirabel madrigal_hopeful dreamer',
                            'moana_adventurer of land and sea',
                            'mufasa_among the stars',
                            'mufasa_respected king',
                            'pain_impudent imp',
                            'pascal_garden chameleon',
                            'perla_nimble seamstress',
                            'rajah_ghostly tiger',
                            'robin hood_eye for detail',
                            'sir kay_unruly knight',
                            'suzy_master seamstress',
                            'tanana_tribal elder',
                            'te ka_lava monster',
                            'the phantom blot_shadowy figure',
                            'the prince_vigilant suitor',
                            'the troubadour_musical narrator',
                            'thomas o\'malley_feline charmer',
                            'thunderbolt_wonder dog',
                            'toby_dogged companion',
                            'toulouse_artistic kitten',
                            'trusty_loyal bloodhound',
                            'tuk tuk_disarmingly cute'
                        ]
                    }
                });
            });

            it('should load all vanilla characters without errors', function () {
                const { context } = contextRef;

                // Verify all cards are loaded and accessible
                expect(context.akelaWolfPackElder).toBeDefined();
                expect(context.berliozMischievousKitten).toBeDefined();
                expect(context.boltDependableFriend).toBeDefined();
                expect(context.denahiImpatientHunter).toBeDefined();
                expect(context.diabloSpitefulRaven).toBeDefined();
                expect(context.drizellaSpoiledStepsister).toBeDefined();
                expect(context.duchessElegantFeline).toBeDefined();
                expect(context.edgarBalthazarAmbitiousButler).toBeDefined();
                expect(context.gaetanMoliereTheMole).toBeDefined();
                expect(context.heiheiRamblingRooster).toBeDefined();
                expect(context.iagoGiantSpectralParrot).toBeDefined();
                expect(context.kashekimAncientRuler).toBeDefined();
                expect(context.kingStefanNewFather).toBeDefined();
                expect(context.kodaSmallishBear).toBeDefined();
                expect(context.ladyKluckProtectiveConfidant).toBeDefined();
                expect(context.mirabelMadrigalHopefulDreamer).toBeDefined();
                expect(context.moanaAdventurerOfLandAndSea).toBeDefined();
                expect(context.mufasaAmongTheStars).toBeDefined();
                expect(context.mufasaRespectedKing).toBeDefined();
                expect(context.painImpudentImp).toBeDefined();
                expect(context.pascalGardenChameleon).toBeDefined();
                expect(context.perlaNimbleSeamstress).toBeDefined();
                expect(context.rajahGhostlyTiger).toBeDefined();
                expect(context.robinHoodEyeForDetail).toBeDefined();
                expect(context.sirKayUnrulyKnight).toBeDefined();
                expect(context.suzyMasterSeamstress).toBeDefined();
                expect(context.tananaTribalElder).toBeDefined();
                expect(context.teKaLavaMonster).toBeDefined();
                expect(context.thePhantomBlotShadowyFigure).toBeDefined();
                expect(context.thePrinceVigilantSuitor).toBeDefined();
                expect(context.theTroubadourMusicalNarrator).toBeDefined();
                expect(context.thomasOmalleyFelineCharmer).toBeDefined();
                expect(context.thunderboltWonderDog).toBeDefined();
                expect(context.tobyDoggedCompanion).toBeDefined();
                expect(context.toulouseArtisticKitten).toBeDefined();
                expect(context.trustyLoyalBloodhound).toBeDefined();
                expect(context.tukTukDisarminglyCute).toBeDefined();

                // Verify all cards are in hand
                expect(context.akelaWolfPackElder).toBeInZone('hand');
                expect(context.berliozMischievousKitten).toBeInZone('hand');
                expect(context.boltDependableFriend).toBeInZone('hand');
                expect(context.denahiImpatientHunter).toBeInZone('hand');
                expect(context.diabloSpitefulRaven).toBeInZone('hand');
                expect(context.drizellaSpoiledStepsister).toBeInZone('hand');
                expect(context.duchessElegantFeline).toBeInZone('hand');
                expect(context.edgarBalthazarAmbitiousButler).toBeInZone('hand');
                expect(context.gaetanMoliereTheMole).toBeInZone('hand');
                expect(context.heiheiRamblingRooster).toBeInZone('hand');
                expect(context.iagoGiantSpectralParrot).toBeInZone('hand');
                expect(context.kashekimAncientRuler).toBeInZone('hand');
                expect(context.kingStefanNewFather).toBeInZone('hand');
                expect(context.kodaSmallishBear).toBeInZone('hand');
                expect(context.ladyKluckProtectiveConfidant).toBeInZone('hand');
                expect(context.mirabelMadrigalHopefulDreamer).toBeInZone('hand');
                expect(context.moanaAdventurerOfLandAndSea).toBeInZone('hand');
                expect(context.mufasaAmongTheStars).toBeInZone('hand');
                expect(context.mufasaRespectedKing).toBeInZone('hand');
                expect(context.painImpudentImp).toBeInZone('hand');
                expect(context.pascalGardenChameleon).toBeInZone('hand');
                expect(context.perlaNimbleSeamstress).toBeInZone('hand');
                expect(context.rajahGhostlyTiger).toBeInZone('hand');
                expect(context.robinHoodEyeForDetail).toBeInZone('hand');
                expect(context.sirKayUnrulyKnight).toBeInZone('hand');
                expect(context.suzyMasterSeamstress).toBeInZone('hand');
                expect(context.tananaTribalElder).toBeInZone('hand');
                expect(context.teKaLavaMonster).toBeInZone('hand');
                expect(context.thePhantomBlotShadowyFigure).toBeInZone('hand');
                expect(context.thePrinceVigilantSuitor).toBeInZone('hand');
                expect(context.theTroubadourMusicalNarrator).toBeInZone('hand');
                expect(context.thomasOmalleyFelineCharmer).toBeInZone('hand');
                expect(context.thunderboltWonderDog).toBeInZone('hand');
                expect(context.tobyDoggedCompanion).toBeInZone('hand');
                expect(context.toulouseArtisticKitten).toBeInZone('hand');
                expect(context.trustyLoyalBloodhound).toBeInZone('hand');
                expect(context.tukTukDisarminglyCute).toBeInZone('hand');
            });
        });
    });
});
