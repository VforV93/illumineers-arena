import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Duration } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SPRING THE TRAP While this character is being challenged, the challenging character gets -1.
export default class LouieOneCoolDuck extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '1_JAF',
            internalName: 'louie_one cool duck',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SPRING THE TRAP] While this character is being challenged, the challenging character gets -1 <STRENGTH>.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.targets?.some((target) => target === context.source),
            },
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffect((context) => ({
                target: context.event.attack.attacker,
                duration: Duration.UntilEndOfAttack,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: -1,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}
