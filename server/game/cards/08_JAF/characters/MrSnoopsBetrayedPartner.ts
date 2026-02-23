import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { EventName } from '../../../core/Constants';

// rules_text: DOUBLE-CROSSING CROOK! During your turn, when this character is banished, you may draw a card.
export default class MrSnoopsBetrayedPartner extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '143_JAF',
            internalName: 'mr. snoops_betrayed partner',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DOUBLE-CROSSING CROOK!] During your turn, when this character is banished, you may draw a card.',
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.card === context.source &&
                    context.game.actionPhaseActivePlayer === context.source.owner
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 })
        });
    }
}
