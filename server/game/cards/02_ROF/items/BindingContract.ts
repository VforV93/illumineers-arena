import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: FOR ALL ETERNITY , one of your characters — Exert chosen character.
// flavor_text: Just a standard form, nothing to worry about.

export default class BindingContract extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '65_ROF',
            internalName: 'binding contract',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[FOR ALL ETERNITY] <EXERT>, one of your characters — Exert chosen character.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.exertFriendlyCharacter(),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
        });
    }
}
