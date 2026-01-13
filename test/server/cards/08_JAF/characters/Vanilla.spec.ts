describe('08_JAF Vanilla Characters', function() {
    integration(function(contextRef) {
        describe('All vanilla characters should be recognized by the game engine', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: [
                            'adelaide bonfamille_patron of the arts',
                            'arianna_queen of corona',
                            'atitaya_fang general',
                            'bambi_prince of the forest',
                            'blue fairy_guiding light',
                            'bobby_purple pigeon',
                            'charlotte la bouff_mardi gras princess',
                            'clawhauser_front desk officer',
                            'dale_bumbler',
                            'dewey_lovable showoff',
                            'druun_ravenous plague',
                            'friend owl_cantankerous neighbor',
                            'general li_head of the imperial army',
                            'honest john_shameless schemer',
                            'jim dear_beloved husband',
                            'jumba jookiba_critical scientist',
                            'khan_war horse',
                            'lafayette_sleepy basset hound',
                            'madam mim_up to no good',
                            'monterey jack_defiant protector',
                            'napoleon_clever bloodhound',
                            'palace guard_spectral sentry',
                            'poe de spell_magica\'s brother',
                            'ryder_fleet-footed infiltrator',
                            'the mouse queen_ruler of mousedom',
                            'tipo_junior chipmunk',
                            'vanellope von schweetz_spunky speedster',
                            'wasabi_always prepared',
                            'wilhelmina packard_the radio operator'
                        ]
                    }
                });
            });

            it('should load all vanilla characters without errors', function () {
                const { context } = contextRef;

                // Verify all cards are loaded and accessible
                expect(context.adelaideBonfamillePatronOfTheArts).toBeDefined();
                expect(context.ariannaQueenOfCorona).toBeDefined();
                expect(context.atitayaFangGeneral).toBeDefined();
                expect(context.bambiPrinceOfTheForest).toBeDefined();
                expect(context.blueFairyGuidingLight).toBeDefined();
                expect(context.bobbyPurplePigeon).toBeDefined();
                expect(context.charlotteLaBouffMardiGrasPrincess).toBeDefined();
                expect(context.clawhauserFrontDeskOfficer).toBeDefined();
                expect(context.daleBumbler).toBeDefined();
                expect(context.deweyLovableShowoff).toBeDefined();
                expect(context.druunRavenousPlague).toBeDefined();
                expect(context.friendOwlCantankerousNeighbor).toBeDefined();
                expect(context.generalLiHeadOfTheImperialArmy).toBeDefined();
                expect(context.honestJohnShamelessSchemer).toBeDefined();
                expect(context.jimDearBelovedHusband).toBeDefined();
                expect(context.jumbaJookibaCriticalScientist).toBeDefined();
                expect(context.khanWarHorse).toBeDefined();
                expect(context.lafayetteSleepyBassetHound).toBeDefined();
                expect(context.madamMimUpToNoGood).toBeDefined();
                expect(context.montereyJackDefiantProtector).toBeDefined();
                expect(context.napoleonCleverBloodhound).toBeDefined();
                expect(context.palaceGuardSpectralSentry).toBeDefined();
                expect(context.poeDeSpellMagicasBrother).toBeDefined();
                expect(context.ryderFleetfootedInfiltrator).toBeDefined();
                expect(context.theMouseQueenRulerOfMousedom).toBeDefined();
                expect(context.tipoJuniorChipmunk).toBeDefined();
                expect(context.vanellopeVonSchweetzSpunkySpeedster).toBeDefined();
                expect(context.wasabiAlwaysPrepared).toBeDefined();
                expect(context.wilhelminaPackardTheRadioOperator).toBeDefined();

                // Verify all cards are in hand
                expect(context.adelaideBonfamillePatronOfTheArts).toBeInZone('hand');
                expect(context.ariannaQueenOfCorona).toBeInZone('hand');
                expect(context.atitayaFangGeneral).toBeInZone('hand');
                expect(context.bambiPrinceOfTheForest).toBeInZone('hand');
                expect(context.blueFairyGuidingLight).toBeInZone('hand');
                expect(context.bobbyPurplePigeon).toBeInZone('hand');
                expect(context.charlotteLaBouffMardiGrasPrincess).toBeInZone('hand');
                expect(context.clawhauserFrontDeskOfficer).toBeInZone('hand');
                expect(context.daleBumbler).toBeInZone('hand');
                expect(context.deweyLovableShowoff).toBeInZone('hand');
                expect(context.druunRavenousPlague).toBeInZone('hand');
                expect(context.friendOwlCantankerousNeighbor).toBeInZone('hand');
                expect(context.generalLiHeadOfTheImperialArmy).toBeInZone('hand');
                expect(context.honestJohnShamelessSchemer).toBeInZone('hand');
                expect(context.jimDearBelovedHusband).toBeInZone('hand');
                expect(context.jumbaJookibaCriticalScientist).toBeInZone('hand');
                expect(context.khanWarHorse).toBeInZone('hand');
                expect(context.lafayetteSleepyBassetHound).toBeInZone('hand');
                expect(context.madamMimUpToNoGood).toBeInZone('hand');
                expect(context.montereyJackDefiantProtector).toBeInZone('hand');
                expect(context.napoleonCleverBloodhound).toBeInZone('hand');
                expect(context.palaceGuardSpectralSentry).toBeInZone('hand');
                expect(context.poeDeSpellMagicasBrother).toBeInZone('hand');
                expect(context.ryderFleetfootedInfiltrator).toBeInZone('hand');
                expect(context.theMouseQueenRulerOfMousedom).toBeInZone('hand');
                expect(context.tipoJuniorChipmunk).toBeInZone('hand');
                expect(context.vanellopeVonSchweetzSpunkySpeedster).toBeInZone('hand');
                expect(context.wasabiAlwaysPrepared).toBeInZone('hand');
                expect(context.wilhelminaPackardTheRadioOperator).toBeInZone('hand');
            });
        });
    });
});
