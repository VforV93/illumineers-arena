import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I'LL HANDLE THIS While this character is at a location, she gets +3 <STRENGTH>.
//             WHAT'S THE HURRY? While this character is at a location, whenever she challenges another character, you may draw a card.
export default class ShenziHyenaPackLeader extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '85_INK',
            internalName: 'shenzi_hyena pack leader',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I\'LL HANDLE THIS] While this character is at a location, she gets +3 <STRENGTH>.',
            condition: (context) => context.source.isInAnyLocation(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 3,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });

        registrar.addTriggeredAbility({
            title: '[WHAT\'S THE HURRY?] While this character is at a location, whenever she challenges another character, you may draw a card.',
            optional: true,
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    context.source.isInAnyLocation() &&
                    event.attack.getAllTargets()?.some((target) => target.isCharacter()),
            },
            immediateEffect: AbilityHelper.immediateEffects.draw(),
        });
    }
}
