import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THE SUN WILL SET When this character is banished, you may reveal the top card of your deck. If it's a character card, you may play that character for free and they enter play exerted. Otherwise, put it on the top of your deck.

export default class MufasaBetrayedLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '14_ROF',
            internalName: 'mufasa_betrayed leader',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[THE SUN WILL SET] When this character is banished, you may reveal the top card of your deck. If it\'s a character card, you may play that character for free and they enter play exerted. Otherwise, put it on the top of your deck.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.lookAtAndChooseOption((context) => {
                const topCard = context.player.getTopCardOfDeck();
                if (!topCard) {
                    return { target: null, perCardButtons: [] };
                }
                if (topCard.isCharacter()) {
                    return {
                        target: topCard,
                        perCardButtons: [
                            {
                                text: 'Play for free (enters exerted)',
                                arg: 'play',
                                immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                                    target: topCard,
                                    playAsType: CardType.Character,
                                    adjustCost: { costAdjustType: CostAdjustType.Free },
                                    entersExerted: true,
                                }),
                            },
                            {
                                text: 'Put on top of deck',
                                arg: 'top',
                                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                            },
                        ],
                    };
                }
                return {
                    target: topCard,
                    perCardButtons: [
                        {
                            text: 'Put on top of deck',
                            arg: 'top',
                            immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                        },
                    ],
                };
            }),
        });
    }
}
