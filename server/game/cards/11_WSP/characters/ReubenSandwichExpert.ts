import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer, ZoneName } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ReubenSandwichExpert extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '21_WSP',
            internalName: 'reuben_sandwich expert',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[LUNCH SPECIAL] <EXERT> — Remove up to 2 damage from chosen character of yours. For each 1 damage removed this way, you pay 1 <INK_COST> less for the next character you play this turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                    cardCondition: (card) => card.isCharacter() && card.damage > 0,
                    amountToDistribute: 2,
                    canDistributeLess: true,
                    controller: RelativePlayer.Self,
                    canChooseNoTargets: true,
                    cardTypeFilter: CardType.Character,
                    maxTargets: 1,
                }),
            },
            ifYouDo: (ifYouDoContext) => {
                const damageHealedEvent = ifYouDoContext.events.find((e) => e.name === EventName.OnDamageHealed);
                const damageHealed = damageHealedEvent?.damageHealed ?? 0;
                return {
                    title: 'For each 1 damage removed this way, you pay 1 <INK_COST> less for the next character you play this turn.',
                    thenCondition: () => damageHealed > 0,
                    immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                        ongoingEffectDescription: 'discount the next character played by',
                        ongoingEffectTargetDescription: 'them',
                        effect: AbilityHelper.ongoingEffects.decreaseCost({
                            cardTypeFilter: CardType.Character,
                            limit: AbilityLimit.perRound(1),
                            amount: damageHealed
                        })
                    })
                };
            }
        });
    }
}