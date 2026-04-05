import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: UNDERWATER ACOUSTICS Characters count as having +2 cost to sing songs while here.
export default class AtlanticaConcertHall extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '33_URS',
            internalName: 'atlantica_concert hall',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[UNDERWATER ACOUSTICS] Characters count as having +2 cost to sing songs while here.',
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 2,
            }),
        });
    }
}
