import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HIGH STANDARDS Whenever this character quests, you may banish chosen item.

export default class VladimirCeramicUnicornFan extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '75_WHI',
            internalName: 'vladimir_ceramic unicorn fan',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[HIGH STANDARDS] Whenever this character quests, you may banish chosen item.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
