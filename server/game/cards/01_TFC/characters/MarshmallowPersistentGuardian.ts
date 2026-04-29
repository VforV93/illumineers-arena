import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: DURABLE When this character is banished in a challenge, you may return this card to your hand.
// flavor_text: Hey! We were just talking about you! All good things, all good things. —Olaf

export default class MarshmallowPersistentGuardian extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '50_TFC',
            internalName: 'marshmallow_persistent guardian',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DURABLE] When this character is banished in a challenge, you may return this card to your hand.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source && event.defeatSource?.type === DefeatSourceType.Attack
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand()
        });
    }
}
