import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LLAMA BREATH When you play this character, you may return chosen character, item, or location with cost 2 or less to their player's hand.
export default class KuzcoBoredRoyal extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '53_JAF',
            internalName: 'kuzco_bored royal',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[LLAMA BREATH] When you play this character, you may return chosen character, item, or location with cost 2 or less to their player\'s hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Character, CardType.Item, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                cardCondition: (card) => card.hasCost() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}

