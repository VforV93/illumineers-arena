import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, GainLoreType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

export default class TodPlayfulKit extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '90_WSP',
            internalName: 'tod_playful kit'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[LOOK AT THIS!] Whenever this character quests, choose one:<ul><li>Gain 1 lore.</li><li>Chosen character of yours gains Evasive until the start of your next turn.</li></ul>',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects((context) => ({
                amountOfChoices: 1,
                choices: () => ({
                    ['Gain 1 lore']: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 1 }),
                    ['Chosen character of yours gains Evasive until the start of your next turn']: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        controller: RelativePlayer.Self,
                        immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                            effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
                        })
                    })
                })
            }))
        });
    }
}
