import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ClarabelleClumsyGuest extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '86_SSK',
            internalName: 'clarabelle_clumsy guest'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[BUTTERFINGERS] When you play this character, you may pay 2 <INK_COST> to banish chosen item.',
            optional: true,
            cost: AbilityHelper.costs.abilityActivationResourceCost(2),
            targetResolver: {
                cardTypeFilter: CardType.Item,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
