import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: BY ORDER OF THE PRINCESS When you play this character, choose one: • Exert chosen damaged character. • Chosen opposing character gains Reckless during their next turn. (They can't quest and must challenge if able.)

export default class JasmineRoyalSeafarer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '70_AZS',
            internalName: 'jasmine_royal seafarer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[BY ORDER OF THE PRINCESS] When you play this character, choose one:<ul><li>Exert chosen damaged character.</li><li>Chosen opposing character gains Reckless during their next turn.</li></ul>',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Exert chosen damaged character']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Exert chosen damaged character.',
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        controller: WildcardRelativePlayer.Any,
                        cardCondition: (card) => card.isCharacter() && card.damage > 0,
                        immediateEffect: AbilityHelper.immediateEffects.exert()
                    }),
                    ['Chosen opposing character gains Reckless during their next turn']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Chosen opposing character gains Reckless during their next turn.',
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
                        zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect((_context) => ({
                            title: 'Chosen opposing character gains Reckless during their next turn.',
                            when: {
                                onBeginRound: (event, context) => {
                                    return context.game.actionPhaseActivePlayer === context.ongoingEffect.target[0].owner;
                                }
                            },
                            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless })
                            })
                        }))
                    })
                })
            })
        });
    }
}
