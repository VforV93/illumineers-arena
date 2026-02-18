import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BaymaxArmoredCompanion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '157_AZS',
            internalName: 'baymax_armored companion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[THE TREATMENT IS WORKING] When you play this character, you may remove up to 2 damage from another chosen character of yours.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                canChooseNoCards: true,
                cardCondition: (card, context) => card.isCharacter() && card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                    cardCondition: (card) => card.isCharacter() && card.damage > 0,
                    amountToDistribute: 2,
                    maxTargets: 1,
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    canChooseNoTargets: true,
                    isRemoving: true,
                })
            }),
            ifYouDo: (ifYouDoContext) => {
                const healedEvent = ifYouDoContext.events.find((e) => e.name === EventName.OnDamageHealed);
                const damageHealed = healedEvent?.damageHealed ?? 0;
                return {
                    title: 'Gain 1 lore for each 1 damage removed this way.',
                    thenCondition: () => damageHealed > 0,
                    immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: damageHealed, type: GainLoreType.Other })
                };
            }
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[THE TREATMENT IS WORKING] Whenever this character quests, you may remove up to 2 damage from another chosen character of yours.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                canChooseNoCards: true,
                cardCondition: (card, context) => card.isCharacter() && card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                    cardCondition: (card) => card.isCharacter() && card.damage > 0,
                    amountToDistribute: 2,
                    maxTargets: 1,
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    canChooseNoTargets: true,
                    isRemoving: true,
                })
            }),
            ifYouDo: (ifYouDoContext) => {
                const healedEvent = ifYouDoContext.events.find((e) => e.name === EventName.OnDamageHealed);
                const damageHealed = healedEvent?.damageHealed ?? 0;
                return {
                    title: 'Gain 1 lore for each 1 damage removed this way.',
                    thenCondition: () => damageHealed > 0,
                    immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: damageHealed, type: GainLoreType.Other })
                };
            }
        });
    }
}