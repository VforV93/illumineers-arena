import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TiggerBouncingAllTheWay extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '37_WSP',
            internalName: 'tigger_bouncing all the way'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SPLENDERIFFIC BOUNCE] When you play this character, you may return chosen character, item, or location with cost 2 or less to their player\'s hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Character, CardType.Item, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                cardCondition: (card) => card.hasCost() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
