import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CLEAN UP , Banish one of your items — Draw a card.
export default class MrsPottsHeadHousekeeper extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '161_JAF',
            internalName: 'mrs. potts_head housekeeper',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[CLEAN UP] <EXERT>, Banish one of your items — Draw a card.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.defeat({ zoneFilter: ZoneName.Item, controller: RelativePlayer.Self })],
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}
