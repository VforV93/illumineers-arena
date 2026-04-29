import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: STAGE A LITTLE ACCIDENT Whenever this character quests, you may deal 1 damage to chosen character.
// flavor_text: Tired of being last, he decided to cut the line.

export default class HansThirteenthInLine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '180_TFC',
            internalName: 'hans_thirteenth in line',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[STAGE A LITTLE ACCIDENT] Whenever this character quests, you may deal 1 damage to chosen character.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            },
        });
    }
}
