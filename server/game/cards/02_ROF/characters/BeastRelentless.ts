import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SECOND WIND Whenever an opposing character is damaged, you may ready this character.

export default class BeastRelentless extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '70_ROF',
            internalName: 'beast_relentless',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SECOND WIND] Whenever an opposing character is damaged, you may ready this character.',
            optional: true,
            when: {
                onDamageDealt: (event, context) =>
                    event.card?.controller === context.player.opponent &&
                    event.card?.isCharacter() &&
                    event.amount > 0,
            },
            immediateEffect: AbilityHelper.immediateEffects.ready((context) => ({ target: context.source })),
        });
    }
}
