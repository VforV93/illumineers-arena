// rules_text: STICK AROUND FOR DINNER This character gets +1 <STRENGTH> for each other Hyena character you have in play. WHAT HAVE WE GOT HERE? Whenever one of your Hyena characters challenges a damaged character, gain 2 lore.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ShenziHeadHyena extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '91_SSK',
            internalName: 'shenzi_head hyena',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[STICK AROUND FOR DINNER] This character gets +1 <STRENGTH> for each other Hyena character you have in play.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => {
                const hyenaCount = context.player.getPlayCharacters({ condition: (c) => c !== context.source && c.hasSomeSubtype(Subtype.Hyena) }).length;
                return {
                    strength: hyenaCount,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                };
            }),
        });

        registrar.addTriggeredAbility({
            title: '[WHAT HAVE WE GOT HERE?] Whenever one of your Hyena characters challenges a damaged character, gain 2 lore.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker.owner === context.source.owner &&
                    event.attack.attacker.hasSomeSubtype(Subtype.Hyena) &&
                    event.attack.getAllTargets()?.some((target) => target.isCharacter() && target.damage > 0),
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
        });
    }
}
