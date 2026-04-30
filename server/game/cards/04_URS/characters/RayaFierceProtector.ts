import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DON'T CROSS ME Whenever this character challenges another character, gain 1 lore for each other damaged character you have in play.
// flavor_text: You're gonna fight an entire army? —Sisu

export default class RayaFierceProtector extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '121_URS',
            internalName: 'raya_fierce protector',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DON\'T CROSS ME] Whenever this character challenges another character, gain 1 lore for each other damaged character you have in play.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    event.attack.targets[0]?.isCharacter(),
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: context.player.getPlayCharacters()
                    .filter((c) => c !== context.source && c.damage > 0).length,
                type: GainLoreType.Other,
            })),
        });
    }
}
