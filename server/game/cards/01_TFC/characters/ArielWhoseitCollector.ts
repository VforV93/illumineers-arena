import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LOOK AT THIS STUFF Whenever you play an item, you may ready this character.
// flavor_text: You want thingamabobs? I got twenty.

export default class ArielWhoseitCollector extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '137_TFC',
            internalName: 'ariel_whoseit collector',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LOOK AT THIS STUFF] Whenever you play an item, you may ready this character.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.isItem(),
            },
            immediateEffect: AbilityHelper.immediateEffects.ready((context) => ({ target: context.source })),
        });
    }
}
