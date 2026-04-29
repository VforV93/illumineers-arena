import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Helga Sinclair.) THIS CHANGES EVERYTHING Whenever this character quests, you may deal 3 damage to chosen damaged character.

export default class HelgaSinclairFemmeFatale extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '74_INK',
            internalName: 'helga sinclair_femme fatale',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[THIS CHANGES EVERYTHING] Whenever this character quests, you may deal 3 damage to chosen damaged character.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.isCharacter() && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 3 }),
            },
        });
    }
}
