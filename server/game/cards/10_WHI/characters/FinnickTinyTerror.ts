import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class FinnickTinyTerror extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '74_WHI',
            internalName: 'finnick_tiny terror'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[YOU BETTER RUN] When you play this character, you may pay 2 <INK_COST> to return chosen opposing character with 2 <STRENGTH> or less to their player\'s hand.',
            optional: true,
            cost: AbilityHelper.costs.abilityActivationResourceCost(2),
            targetResolver: { cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand() },
        });
    }
}
