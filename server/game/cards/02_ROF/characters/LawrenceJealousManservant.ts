import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: PAYBACK While this character has no damage, he gets +4 <STRENGTH>.
export default class LawrenceJealousManservant extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '186_ROF',
            internalName: 'lawrence_jealous manservant',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[PAYBACK] While this character has no damage, he gets +4 <STRENGTH>.',
            condition: (context) => context.source.damage === 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 4,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
