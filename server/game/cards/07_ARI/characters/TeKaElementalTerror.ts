import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TeKaElementalTerror extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '54_ARI',
            internalName: 'te ka_elemental terror',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ANCIENT RAGE] During your turn, whenever an opposing character is exerted, banish them.',
            when: {
                [EventName.OnCardExerted]: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card.owner === context.source.owner.opponent &&
                    event.card.isCharacter()
            },
            immediateEffect: AbilityHelper.immediateEffects.defeat((context) => ({
                target: context.event.card
            }))
        });
    }
}
