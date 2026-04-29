import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: BLIZZARD — Exert chosen character.
// flavor_text: Freeze Zeus!

export default class HydrosIceTitan extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '39_INK',
            internalName: 'hydros_ice titan',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[BLIZZARD] — Exert chosen character.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
        });
    }
}
