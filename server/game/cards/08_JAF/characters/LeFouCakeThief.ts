import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ALL FOR ME , Banish one of your items — Chosen opponent loses 1 lore and you gain 1 lore.
export default class LeFouCakeThief extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '138_JAF',
            internalName: 'lefou_cake thief',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[ALL FOR ME] <EXERT>, Banish one of your items — Chosen opponent loses 1 lore and you gain 1 lore.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.defeat({ zoneFilter: ZoneName.Item, controller: RelativePlayer.Self })],
            cannotTargetFirst: true,
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.gainLore({
                    type: GainLoreType.Other,
                    loreAmount: -1,
                    target: context.player.opponent,
                }),
                AbilityHelper.immediateEffects.gainLore({
                    type: GainLoreType.Other,
                    loreAmount: 1,
                    target: context.player,
                }),
            ]),
        });
    }
}
