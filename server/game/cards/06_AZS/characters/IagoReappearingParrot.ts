import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class IagoReappearingParrot extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '45_AZS',
            internalName: 'iago_reappearing parrot',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[GUESS WHO] When this character is banished in a challenge, return this card to your hand.',
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source &&
                    event.defeatSource?.type === DefeatSourceType.Attack,
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
        });
    }
}
