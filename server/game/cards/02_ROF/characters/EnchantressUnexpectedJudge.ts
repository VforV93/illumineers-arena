import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Duration } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TRUE FORM While being challenged, this character gets +2 <STRENGTH>.
export default class EnchantressUnexpectedJudge extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '80_ROF',
            internalName: 'enchantress_unexpected judge',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TRUE FORM] While being challenged, this character gets +2 <STRENGTH>.',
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
