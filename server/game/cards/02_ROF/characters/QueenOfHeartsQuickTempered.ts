import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ROYAL RAGE When you play this character, deal 1 damage to chosen damaged opposing character.
// flavor_text: You know, we could make her really angry. Shall we try?%—Cheshire Cat

export default class QueenOfHeartsQuickTempered extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '90_ROF',
            internalName: 'queen of hearts_quick-tempered',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ROYAL RAGE] When you play this character, deal 1 damage to chosen damaged opposing character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                cardCondition: (card) => card.isCharacter() && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            },
        });
    }
}
