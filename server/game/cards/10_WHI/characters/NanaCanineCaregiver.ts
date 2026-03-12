import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class NanaCanineCaregiver extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '53_WHI',
            internalName: 'nana_canine caregiver',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HELPFUL INSTINCTS] When you play this character, you may choose and discard a card to return chosen character with cost 2 or less to their player\'s hand.',
            optional: true,
            cost: AbilityHelper.costs.discardCardFromOwnHand(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: WildcardZoneName.AnyPlay,
                cardCondition: (card) => card.isCharacter() && card.hasCost() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
