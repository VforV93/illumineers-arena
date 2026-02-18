import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ICE OVER 1 , Choose and discard a card — Exert chosen opposing character.
export default class ElsaFierceProtector extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '60_JAF',
            internalName: 'elsa_fierce protector',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[ICE OVER] 1 <INK_COST>, Choose and discard a card — Exert chosen opposing character.',
            cost: [
                AbilityHelper.costs.abilityActivationResourceCost(1),
                AbilityHelper.costs.discardCardFromOwnHand(),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
        });
    }
}

