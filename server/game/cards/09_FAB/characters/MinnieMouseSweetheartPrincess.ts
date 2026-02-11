import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class MinnieMouseSweetheartPrincess extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '5_FAB',
            internalName: 'minnie mouse_sweetheart princess',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[ROYAL FAVOR] Your characters named Mickey Mouse gain Support.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card.isCharacter() &&
                card.title?.toLowerCase().includes('mickey mouse'),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Support })
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[BYE BYE, NOW] Whenever this character quests, you may banish chosen exerted character with 5 <STRENGTH> or more.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.exerted && card.getStrength() >= 5,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
