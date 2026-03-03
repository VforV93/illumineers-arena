// rules_text: FIDDLE FADDLE While being challenged, this character gets +2 <STRENGTH>.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Duration } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class FloraGoodFairy extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '75_SSK',
            internalName: 'flora_good fairy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[FIDDLE FADDLE] While being challenged, this character gets +2 <STRENGTH>.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.getAllTargets()?.some((target) => target === context.source),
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
