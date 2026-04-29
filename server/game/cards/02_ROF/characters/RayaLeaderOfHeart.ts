import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, DamageType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 4 (You may pay 4 to play this on top of one of your characters named Raya.) CHAMPION OF KUMANDRA Whenever this character challenges a damaged character, she takes no damage from the challenge.

export default class RayaLeaderOfHeart extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '123_ROF',
            internalName: 'raya_leader of heart',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[CHAMPION OF KUMANDRA] Whenever this character challenges a damaged character, she takes no damage from the challenge.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    event.attack.targets.some((target) => target.isCharacter() && (target.damage ?? 0) > 0),
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisAttackCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.gainAbility({
                    title: 'Prevent all combat damage that would be dealt to this unit',
                    type: AbilityType.ReplacementEffect,
                    when: {
                        onDamageDealt: (event, context) =>
                            event.card === context.source && event.type === DamageType.Challenge,
                    },
                }),
            })),
        });
    }
}
