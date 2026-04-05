import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: REVITALIZING WATERS Characters get +1 <STRENGTH> and +1 <WILLPOWER> while here.
export default class HiddenCoveTranquilHaven extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '101_URS',
            internalName: 'hidden cove_tranquil haven',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[REVITALIZING WATERS] Characters get +1 <STRENGTH> and +1 <WILLPOWER> while here.',
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 1,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
