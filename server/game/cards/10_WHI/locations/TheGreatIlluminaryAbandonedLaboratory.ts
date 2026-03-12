import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { AbilityType } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TheGreatIlluminaryAbandonedLaboratory extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '68_WHI',
            internalName: 'the great illuminary_abandoned laboratory',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[STARTLING DISCOVERY] Characters gain "<EXERT> — Draw a card" while here.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.gainAbility({
                type: AbilityType.Effect,
                title: '<EXERT> — Draw a card.',
                cost: AbilityHelper.costs.exhaustSelf(),
                immediateEffect: AbilityHelper.immediateEffects.draw()
            })
        });
    }
}
