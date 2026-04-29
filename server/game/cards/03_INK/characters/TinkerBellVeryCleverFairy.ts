import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I CAN USE THAT Whenever one of your items is banished, you may put that card into your inkwell facedown and exerted.
// flavor_text: She lives in a world of possibilities.

export default class TinkerBellVeryCleverFairy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '157_INK',
            internalName: 'tinker bell_very clever fairy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[I CAN USE THAT] Whenever one of your items is banished, you may put that card into your inkwell facedown and exerted.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    event.card !== context.source &&
                    event.card.isItem() &&
                    event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({
                target: context.event.card,
            })),
        });
    }
}
