describe('05_SSK Vanilla Characters', function() {
    integration(function(contextRef) {
        describe('All vanilla characters should be recognized by the game engine', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: [
                            'archimedes_electrified owl',
                            'archimedes_exasperated owl',
                            'arthur_novice sparrow',
                            'arthur_wart',
                            'banzai_gluttonous predator',
                            'basil_practiced detective',
                            'chaca_impressive daughter',
                            'daisy duck_spotless food-fighter',
                            'denahi_avenging brother',
                            'fauna_good fairy',
                            'fix-it felix, jr._trusty builder',
                            'gazelle_pop star',
                            'heihei_protective rooster',
                            'king candy_sovereign of sugar',
                            'kronk_unlicensed investigator',
                            'lilo_junior cake decorator',
                            'little john_camp cook',
                            'ludwig von drake_self-proclaimed genius',
                            'luisa madrigal_entertaining muscle',
                            'maleficent_vengeful sorceress',
                            'mickey mouse_food fight defender',
                            'moana_determined explorer',
                            'monstro_whale of a whale',
                            'nala_mischievous cub',
                            'pete_pastry chomper',
                            'rancis fluggerbutter_chocolate charger',
                            'royal guard_bovine protector',
                            'rudy_groove disrupter',
                            'rutt_northern moose',
                            'scrooge mcduck_afficionado of antiquities',
                            'sir ector_castle lord',
                            'sleepy_sluggish knight',
                            'snowanna rainbeau_cool competitor',
                            'taffyta muttonfudge_ruthless rival',
                            'the queen_cruelest of all',
                            'tuke_northern moose',
                            'vanellope von schweetz_sugar rush champ',
                            'white rabbit_royal herald',
                            'zazu_advisor to mufasa'
                        ]
                    }
                });
            });

            it('should load all vanilla characters without errors', function () {
                const { context } = contextRef;

                // Verify all cards are loaded and accessible
                expect(context.archimedesElectrifiedOwl).toBeDefined();
                expect(context.archimedesExasperatedOwl).toBeDefined();
                expect(context.arthurNoviceSparrow).toBeDefined();
                expect(context.arthurWart).toBeDefined();
                expect(context.banzaiGluttonousPredator).toBeDefined();
                expect(context.basilPracticedDetective).toBeDefined();
                expect(context.chacaImpressiveDaughter).toBeDefined();
                expect(context.daisyDuckSpotlessFoodfighter).toBeDefined();
                expect(context.denahiAvengingBrother).toBeDefined();
                expect(context.faunaGoodFairy).toBeDefined();
                expect(context.fixitFelixJrTrustyBuilder).toBeDefined();
                expect(context.gazellePopStar).toBeDefined();
                expect(context.heiheiProtectiveRooster).toBeDefined();
                expect(context.kingCandySovereignOfSugar).toBeDefined();
                expect(context.kronkUnlicensedInvestigator).toBeDefined();
                expect(context.liloJuniorCakeDecorator).toBeDefined();
                expect(context.littleJohnCampCook).toBeDefined();
                expect(context.ludwigVonDrakeSelfproclaimedGenius).toBeDefined();
                expect(context.luisaMadrigalEntertainingMuscle).toBeDefined();
                expect(context.maleficentVengefulSorceress).toBeDefined();
                expect(context.mickeyMouseFoodFightDefender).toBeDefined();
                expect(context.moanaDeterminedExplorer).toBeDefined();
                expect(context.monstroWhaleOfAWhale).toBeDefined();
                expect(context.nalaMischievousCub).toBeDefined();
                expect(context.petePastryChomper).toBeDefined();
                expect(context.rancisFluggerbutterChocolateCharger).toBeDefined();
                expect(context.royalGuardBovineProtector).toBeDefined();
                expect(context.rudyGrooveDisrupter).toBeDefined();
                expect(context.ruttNorthernMoose).toBeDefined();
                expect(context.scroogeMcduckAfficionadoOfAntiquities).toBeDefined();
                expect(context.sirEctorCastleLord).toBeDefined();
                expect(context.sleepySluggishKnight).toBeDefined();
                expect(context.snowannaRainbeauCoolCompetitor).toBeDefined();
                expect(context.taffytaMuttonfudgeRuthlessRival).toBeDefined();
                expect(context.theQueenCruelestOfAll).toBeDefined();
                expect(context.tukeNorthernMoose).toBeDefined();
                expect(context.vanellopeVonSchweetzSugarRushChamp).toBeDefined();
                expect(context.whiteRabbitRoyalHerald).toBeDefined();
                expect(context.zazuAdvisorToMufasa).toBeDefined();

                // Verify all cards are in hand
                expect(context.archimedesElectrifiedOwl).toBeInZone('hand');
                expect(context.archimedesExasperatedOwl).toBeInZone('hand');
                expect(context.arthurNoviceSparrow).toBeInZone('hand');
                expect(context.arthurWart).toBeInZone('hand');
                expect(context.banzaiGluttonousPredator).toBeInZone('hand');
                expect(context.basilPracticedDetective).toBeInZone('hand');
                expect(context.chacaImpressiveDaughter).toBeInZone('hand');
                expect(context.daisyDuckSpotlessFoodfighter).toBeInZone('hand');
                expect(context.denahiAvengingBrother).toBeInZone('hand');
                expect(context.faunaGoodFairy).toBeInZone('hand');
                expect(context.fixitFelixJrTrustyBuilder).toBeInZone('hand');
                expect(context.gazellePopStar).toBeInZone('hand');
                expect(context.heiheiProtectiveRooster).toBeInZone('hand');
                expect(context.kingCandySovereignOfSugar).toBeInZone('hand');
                expect(context.kronkUnlicensedInvestigator).toBeInZone('hand');
                expect(context.liloJuniorCakeDecorator).toBeInZone('hand');
                expect(context.littleJohnCampCook).toBeInZone('hand');
                expect(context.ludwigVonDrakeSelfproclaimedGenius).toBeInZone('hand');
                expect(context.luisaMadrigalEntertainingMuscle).toBeInZone('hand');
                expect(context.maleficentVengefulSorceress).toBeInZone('hand');
                expect(context.mickeyMouseFoodFightDefender).toBeInZone('hand');
                expect(context.moanaDeterminedExplorer).toBeInZone('hand');
                expect(context.monstroWhaleOfAWhale).toBeInZone('hand');
                expect(context.nalaMischievousCub).toBeInZone('hand');
                expect(context.petePastryChomper).toBeInZone('hand');
                expect(context.rancisFluggerbutterChocolateCharger).toBeInZone('hand');
                expect(context.royalGuardBovineProtector).toBeInZone('hand');
                expect(context.rudyGrooveDisrupter).toBeInZone('hand');
                expect(context.ruttNorthernMoose).toBeInZone('hand');
                expect(context.scroogeMcduckAfficionadoOfAntiquities).toBeInZone('hand');
                expect(context.sirEctorCastleLord).toBeInZone('hand');
                expect(context.sleepySluggishKnight).toBeInZone('hand');
                expect(context.snowannaRainbeauCoolCompetitor).toBeInZone('hand');
                expect(context.taffytaMuttonfudgeRuthlessRival).toBeInZone('hand');
                expect(context.theQueenCruelestOfAll).toBeInZone('hand');
                expect(context.tukeNorthernMoose).toBeInZone('hand');
                expect(context.vanellopeVonSchweetzSugarRushChamp).toBeInZone('hand');
                expect(context.whiteRabbitRoyalHerald).toBeInZone('hand');
                expect(context.zazuAdvisorToMufasa).toBeInZone('hand');
            });
        });
    });
});
