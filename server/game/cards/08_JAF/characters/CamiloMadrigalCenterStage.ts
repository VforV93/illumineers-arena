import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ENCORE! ENCORE! When this character is banished in a challenge, return this card to your hand.
export default class CamiloMadrigalCenterStage extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '75_JAF',
            internalName: 'camilo madrigal_center stage',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ENCORE! ENCORE!] When this character is banished in a challenge, return this card to your hand.',
            when: {
                onCardBanished: (event, context) =>
                    event.isDefeatedByAttacker &&
                    event.card === context.source &&
                    event.defeatSource?.type === DefeatSourceType.Attack,
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
        });
    }
}

