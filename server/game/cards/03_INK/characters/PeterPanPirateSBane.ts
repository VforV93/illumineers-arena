import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, DamageModificationType, Subtype } from '../../../core/Constants';
import { DamageSourceType } from '../../../IDamageOrDefeatSource';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 4 (You may pay 4 to play this on top of one of your characters named Peter Pan.) Evasive (Only characters with Evasive can challenge this character.) YOU'RE NEXT! Whenever he challenges a Pirate character, this character takes no damage from the challenge.

export default class PeterPanPirateSBane extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '120_INK',
            internalName: 'peter pan_pirate\'s bane',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[YOU\'RE NEXT!] Whenever he challenges a Pirate character, this character takes no damage from the challenge.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    event.attack.targets.some((target) => target.isCharacter() && target.hasSomeSubtype(Subtype.Pirate)),
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisAttackCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.gainDamageModificationAbility({
                    title: 'Prevent all challenge damage that would be dealt to this character',
                    type: AbilityType.DamageModification,
                    modificationType: DamageModificationType.PreventAll,
                    damageOfType: DamageSourceType.Attack,
                }),
            })),
        });
    }
}
