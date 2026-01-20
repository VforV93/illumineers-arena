import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, DamageCounterType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import { CardTargetResolver } from '../../../core/ability/abilityTargets/CardTargetResolver';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CheshireCatInexplicable extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '60_WHI',
            internalName: 'cheshire cat_inexplicable',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[IT\'S LOADS OF FUN] Whenever you put a card under this character, you may move up to 2 damage counters from chosen character to chosen opposing character.',
            when: {
                onPutCardUnder: (event, context) => event.card === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => {
                    // Check if there are valid opposing character targets (considers Ward and other restrictions)
                    const targetResolver = new CardTargetResolver('damageTarget', {
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
                        zoneFilter: ZoneName.Character
                    });
                    return targetResolver.hasLegalTarget(context);
                },
                onTrue: AbilityHelper.immediateEffects.distributeHealingAmong({
                    cardCondition: (card) => card.isCharacter() && card.damage > 0,
                    amountToDistribute: 3,
                    controller: WildcardRelativePlayer.Any,
                    canChooseNoTargets: true,
                    cardTypeFilter: CardType.Character,
                    maxTargets: 1,
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }),
            ifYouDo: (ifYouDoContext) => ({
                title: 'Move the damage counters to chosen opposing character.',
                thenCondition: () => ifYouDoContext.events[0].totalDistributed > 0,
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.damageCounter({ type: DamageCounterType.Move, amount: ifYouDoContext.events[0].totalDistributed })
                }
            })
        });
    }
}