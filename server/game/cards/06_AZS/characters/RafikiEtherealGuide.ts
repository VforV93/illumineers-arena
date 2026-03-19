import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RafikiEtherealGuide extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '52_AZS',
            internalName: 'rafiki_ethereal guide',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ASTRAL ATTUNEMENT] During your turn, whenever a card is put into your inkwell, you may draw a card.',
            optional: true,
            when: {
                onCardInked: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw(),
        });
    }
}
