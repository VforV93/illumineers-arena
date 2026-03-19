import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class HerculesBabyDemigod extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '86_AZS',
            internalName: 'hercules_baby demigod',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[STRONG LIKE HIS DAD] <EXERT>, 3 <INK_COST> — Deal 1 damage to chosen damaged character.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(3),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.isCharacter() && (card.damage ?? 0) > 0,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            },
        });
    }
}
