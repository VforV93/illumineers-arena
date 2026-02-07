import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class StitchRockStar extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '23_TFC',
            internalName: 'stitch_rock star',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ADORING FANS] Whenever you play a character with cost 2 or less, you may exert them to draw a card.',
            when: {
                onUnitEntersPlay: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.isCharacter() &&
                    event.card.hasCost() &&
                    event.card.cost <= 2
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.exert((context) => ({
                target: context.event.card
            })),
            ifYouDo: {
                title: 'Draw a card',
                immediateEffect: AbilityHelper.immediateEffects.draw()
            }
        });
    }
}
