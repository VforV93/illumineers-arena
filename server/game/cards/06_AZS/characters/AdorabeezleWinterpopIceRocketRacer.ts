import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: KEEP DRIVING While this character has damage, she gets +1 <LORE>.
// flavor_text: It'll take more than that to knock <me> out of the race!

export default class AdorabeezleWinterpopIceRocketRacer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '116_AZS',
            internalName: 'adorabeezle winterpop_ice rocket racer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[KEEP DRIVING] While this character has damage, she gets +1 <LORE>.',
            condition: (context) => (context.source.damage ?? 0) > 0,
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
