import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DISTANT SHORES Whenever one of your Pirate characters quests while at a location, draw a card.
// flavor_text: The answers we're looking for are on the other side of that maze, I just know it!

export default class DaisyDuckPirateCaptain extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '81_AZS',
            internalName: 'daisy duck_pirate captain',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DISTANT SHORES] Whenever one of your Pirate characters quests while at a location, draw a card.',
            when: {
                onQuest: (event, context) =>
                    event.card.owner === context.source.owner &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Pirate) &&
                    event.card.isInAnyLocation()
            },
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}
