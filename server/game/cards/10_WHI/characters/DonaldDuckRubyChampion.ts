import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { InkColor } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HIGH ENERGY Your other Ruby characters get +1 <STRENGTH>. POWERFUL REWARD Your other Ruby characters with 7 <STRENGTH> or more get +1 <LORE>.

export default class DonaldDuckRubyChampion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '121_WHI',
            internalName: 'donald duck_ruby champion',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[HIGH ENERGY] Your other Ruby characters get +1 <STRENGTH>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card !== context.source &&
                card.controller === context.source.controller &&
                card.inkColors.includes(InkColor.Ruby),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });

        registrar.addConstantAbility({
            title: '[POWERFUL REWARD] Your other Ruby characters with 7 <STRENGTH> or more get +1 <LORE>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card !== context.source &&
                card.controller === context.source.controller &&
                card.inkColors.includes(InkColor.Ruby) &&
                card.getStrength() >= 7,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 1,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
