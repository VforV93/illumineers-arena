// rules_text: Shift 4 HUMBLE PIE When you play this character, if you used Shift to play him, each opponent loses 2 lore. RAGING DUCK While an opponent has 10 or more lore, this character gets +6 <STRENGTH>.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, StandardTriggeredAbilityType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DonaldDuckPieSlinger extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '107_SSK',
            internalName: 'donald duck_pie slinger',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[HUMBLE PIE] When you play this character, if you used Shift to play him, each opponent loses 2 lore.',
            when: {
                [StandardTriggeredAbilityType.WhenPlayedUsingShift]: true
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                type: GainLoreType.Other,
                loreAmount: -2,
                target: context.player.opponent
            }))
        });

        registrar.addConstantAbility({
            title: '[RAGING DUCK] While an opponent has 10 or more lore, this character gets +6 <STRENGTH>.',
            condition: (context) => context.source.owner.opponent.lore >= 10,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 6, willpower: 0, lore: 0, moveCost: 0, singerValue: 0
            })
        });
    }
}
