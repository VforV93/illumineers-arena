import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Clear It Out\ When you play this character, you may pay 1 {I} to banish chosen item.
// flavor_text: “I don't know what that is, but let's send it back where it came from.”

export default class AladdinDoingHisPart extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '85_ATV',
            internalName: 'aladdin_doing his part',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Clear It Out] When you play this character, you may pay 1 <INK_COST> to banish chosen item.',
            optional: true,
            cost: AbilityHelper.costs.abilityActivationResourceCost(1),
            targetResolver: {
                cardTypeFilter: CardType.Item,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
