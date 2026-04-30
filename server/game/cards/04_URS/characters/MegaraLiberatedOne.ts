import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Ward (Opponents can't choose this character except to challenge.) PEOPLE ALWAYS DO CRAZY THINGS Whenever you play a character named Hercules, you may ready this character.

export default class MegaraLiberatedOne extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '80_URS',
            internalName: 'megara_liberated one',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[PEOPLE ALWAYS DO CRAZY THINGS] Whenever you play a character named Hercules, you may ready this character.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.isCharacter() &&
                    event.card.hasName('Hercules'),
            },
            immediateEffect: AbilityHelper.immediateEffects.ready((context) => ({ target: context.source })),
        });
    }
}
