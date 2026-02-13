import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, GainLoreType, ZoneName } from '../../../core/Constants';

export default class PocahontasFollowingTheWind extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '42_WSP',
            internalName: 'pocahontas_following the wind'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WHAT IS MY PATH?] Whenever this character quests, gain lore equal to another chosen exerted character\'s <LORE>.',
            targetResolver: { cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card.isCharacter() && card.uuid !== context.source.uuid && card.exerted,
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }) },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Gain lore equal to chosen exerted character\'s <LORE>.',
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: ifYouDoContext.target.getQuestValue() })
            })
        });
    }
}
