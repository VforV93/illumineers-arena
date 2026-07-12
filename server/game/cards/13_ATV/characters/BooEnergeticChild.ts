import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Rush> (This character can challenge the turn they're played.) \Kid-Tastrophe!\ Whenever this character challenges another character with 3 {S} or less, banish that character. (No damage is dealt in that challenge.)

export default class BooEnergeticChild extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '127_ATV',
            internalName: 'boo_energetic child',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Kid-Tastrophe!] Whenever this character challenges another character with 3 <STRENGTH> or less, banish that character.',
            when: {
                onAttackDeclared: (event, context) => {
                    const target = event.attack.targets[0];
                    return event.attack.attacker === context.source && !!target?.isCharacter?.() && target.getStrength() <= 3;
                },
            },
            immediateEffect: AbilityHelper.immediateEffects.defeat((context) => ({ target: context.event.attack.targets[0] })),
        });
    }
}
