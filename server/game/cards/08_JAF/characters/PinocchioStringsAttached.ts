import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: GOT TO KEEP REAL QUIET Once during your turn, whenever you ready this character, you may draw a card.
export default class PinocchioStringsAttached extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '61_JAF',
            internalName: 'pinocchio_strings attached',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[GOT TO KEEP REAL QUIET] Once during your turn, whenever you ready this character, you may draw a card.',
            optional: true,
            limit: this.game.abilityLimit.perRound(1),
            when: {
                [EventName.OnCardReadied]: (event, context) =>
                    event.card === context.source &&
                    context.source.owner === context.game.actionPhaseActivePlayer,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}

