import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Singer 5 A WONDERFUL DREAM <EXERT> — Remove up to 3 damage from chosen Princess character.
export default class CinderellaGentleAndKind extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '3_TFC',
            internalName: 'cinderella_gentle and kind',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[A WONDERFUL DREAM] <EXERT> — Remove up to 3 damage from chosen Princess character.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Princess),
                amountToDistribute: 3,
                canDistributeLess: true,
                canChooseNoTargets: true,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                maxTargets: 1,
                isRemoving: true,
            }),
        });
    }
}
