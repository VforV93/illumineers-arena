import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: OFF WITH THEIR HEADS! Whenever an opposing character is banished, you may ready this character.
// flavor_text: The fourth Rule of Villainy: Do whatever it takes to get ahead.

export default class QueenOfHeartsCapriciousMonarch extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '192_ROF',
            internalName: 'queen of hearts_capricious monarch',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[OFF WITH THEIR HEADS!] Whenever an opposing character is banished, you may ready this character.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    event.card.isCharacter() &&
                    event.card.controller === context.source.controller.opponent,
            },
            immediateEffect: AbilityHelper.immediateEffects.ready((context) => ({ target: context.source })),
        });
    }
}
