import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { KeywordName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: FLIGHT CABIN Your exerted characters gain Ward. (Opponents can't choose them except to challenge.)
// flavor_text: Flight 3759 boarding now! Let's go get that lore!%—Orville

export default class SardineCan extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '170_ROF',
            internalName: 'sardine can',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[FLIGHT CABIN] Your exerted characters gain Ward.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.exerted,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Ward),
        });
    }
}
