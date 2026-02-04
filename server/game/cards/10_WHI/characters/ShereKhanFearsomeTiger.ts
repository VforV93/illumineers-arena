import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, DamageCounterType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ShereKhanFearsomeTiger extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '88_WHI',
            internalName: 'shere khan_fearsome tiger',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[ON THE HUNT] Whenever this character quests, banish chosen opposing damaged character. Then, you may put 1 damage counter on another chosen character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            },
            then: (context) => ({
                title: 'Put 1 damage counter on another chosen character',
                immediateEffect: AbilityHelper.immediateEffects.selectCard({
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.damageCounter((ctx) => ({
                        type: DamageCounterType.Add,
                        amount: 1,
                        // target: ctx.target
                    }))
                })
            })
        });
    }
}
