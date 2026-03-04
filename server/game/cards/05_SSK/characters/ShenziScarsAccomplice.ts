// rules_text: EASY PICKINGS While challenging a damaged character, this character gets +2 <STRENGTH>.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Duration } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ShenziScarsAccomplice extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '70_SSK',
            internalName: 'shenzi_scar\'s accomplice',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[EASY PICKINGS] While challenging a damaged character, this character gets +2 <STRENGTH>.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    event.attack.getAllTargets()?.some((target) => target.isCharacter() && target.damage > 0),
            },
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffect((context) => ({
                target: context.source,
                duration: Duration.UntilEndOfAttack,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 2,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}
