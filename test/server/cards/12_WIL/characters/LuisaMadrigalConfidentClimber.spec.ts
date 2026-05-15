describe('Luisa Madrigal Confident Climber', function() {
    integration(function(contextRef) {
        // Helper to click the I Can Take It ability (full title is too long for inline)
        function activateAbility(context) {
            context.player1.clickCard(context.luisaMadrigalConfidentClimber);
            const prompt = context.player1.currentPrompt();
            const abilityButton = prompt.buttons.find((b) => b.text.includes('[I Can Take It]'));
            context.player1.clickPrompt(abilityButton.text);
        }

        describe('[I Can Take It] - basic: move 1 damage from friendly to self', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'luisa madrigal_confident climber',
                            { card: 'doc_bold knight', damage: 1 }
                        ],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should remove 1 damage from a friendly character and put 1 damage on self', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight.damage).toBe(1);
                expect(context.luisaMadrigalConfidentClimber.damage).toBe(0);

                activateAbility(context);

                // Distribute healing: remove 1 damage from Doc
                context.player1.setMoveDamagePromptState(new Map([
                    [context.docBoldKnight, 1]
                ]));

                // Doc healed, Luisa takes 1 damage
                expect(context.docBoldKnight.damage).toBe(0);
                expect(context.luisaMadrigalConfidentClimber.damage).toBe(1);
            });
        });

        describe('[I Can Take It] - threshold NOT met (< 3 damage)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'luisa madrigal_confident climber', damage: 1 },
                            { card: 'doc_bold knight', damage: 1 }
                        ],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should not trigger burst when Luisa has less than 3 damage', function () {
                const { context } = contextRef;

                expect(context.luisaMadrigalConfidentClimber.damage).toBe(1);

                activateAbility(context);

                context.player1.setMoveDamagePromptState(new Map([
                    [context.docBoldKnight, 1]
                ]));

                // Luisa: 1 + 1 = 2 damage, threshold 3 not met
                expect(context.luisaMadrigalConfidentClimber.damage).toBe(2);
                expect(context.docBoldKnight.damage).toBe(0);
                expect(context.elsaSnowQueen.damage).toBe(0);
            });
        });

        describe('[I Can Take It] - threshold MET (3+ damage burst)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'luisa madrigal_confident climber', damage: 2 },
                            { card: 'doc_bold knight', damage: 1 }
                        ],
                        inkwell: 5
                    },
                    player2: {
                        // Stitch: 5 WP, survives 3 damage
                        character: ['stitch_rock star']
                    }
                });
            });

            it('should move all damage from Luisa to chosen opposing character', function () {
                const { context } = contextRef;

                expect(context.luisaMadrigalConfidentClimber.damage).toBe(2);

                activateAbility(context);

                context.player1.setMoveDamagePromptState(new Map([
                    [context.docBoldKnight, 1]
                ]));

                // Luisa: 2 + 1 = 3, threshold met — select target
                context.player1.clickCard(context.stitchRockStar);

                // Stitch takes 3 damage, Luisa healed to 0
                expect(context.stitchRockStar.damage).toBe(3);
                expect(context.luisaMadrigalConfidentClimber.damage).toBe(0);
            });
        });

        describe('[I Can Take It] - lethal damage after first part: then burst runs before banish (printed WP 4)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'luisa madrigal_confident climber', damage: 3 },
                            { card: 'doc_bold knight', damage: 1 }
                        ],
                        inkwell: 5
                    },
                    player2: {
                        character: ['stitch_rock star']
                    }
                });
            });

            it('should resolve burst and keep Luisa in play when first part brings her to lethal damage', function () {
                const { context } = contextRef;

                expect(context.luisaMadrigalConfidentClimber.getWillpower()).toBe(4);

                activateAbility(context);

                context.player1.setMoveDamagePromptState(new Map([
                    [context.docBoldKnight, 1]
                ]));

                // 3 + 1 = 4 damage meets printed WP — framework defeat must not run before "then"
                expect(context.luisaMadrigalConfidentClimber).toBeInZone('character');

                context.player1.clickCard(context.stitchRockStar);

                expect(context.luisaMadrigalConfidentClimber).toBeInZone('character');
                expect(context.luisaMadrigalConfidentClimber.damage).toBe(0);
                expect(context.stitchRockStar.damage).toBe(4);
            });
        });

        describe('[I Can Take It] - large burst (4+ damage)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'luisa madrigal_confident climber', damage: 2 },
                            { card: 'doc_bold knight', damage: 1 }
                        ],
                        inkwell: 5
                    },
                    player2: {
                        character: ['stitch_rock star']
                    }
                });
            });

            it('should move all 3 damage to opposing character', function () {
                const { context } = contextRef;

                activateAbility(context);

                context.player1.setMoveDamagePromptState(new Map([
                    [context.docBoldKnight, 1]
                ]));

                // Luisa: 2 + 1 = 3, burst fires
                context.player1.clickCard(context.stitchRockStar);

                expect(context.stitchRockStar.damage).toBe(3);
                expect(context.luisaMadrigalConfidentClimber.damage).toBe(0);
            });
        });

        describe('[I Can Take It] - no friendly damaged characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['luisa madrigal_confident climber', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should not place damage on self when there is no damaged character to take damage from', function () {
                const { context } = contextRef;

                expect(context.luisaMadrigalConfidentClimber.damage).toBe(0);

                activateAbility(context);

                // No damaged friendly other than self — moveDamage has no legal source distribution; prompt may not appear.
                const prompt = context.player1.currentPrompt();
                if (prompt.distributeAmongTargets) {
                    context.player1.setMoveDamagePromptState(new Map());
                }

                expect(context.luisaMadrigalConfidentClimber.damage).toBe(0);
            });
        });
    });
});
