import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, Subtype, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: FINAL ENCHANTMENT Banish this item — Banish chosen Villain character.
// flavor_text: Almost as powerful as True Love's Kiss.

export default class SwordOfTruth extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '136_TFC',
            internalName: 'sword of truth',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[FINAL ENCHANTMENT] Banish this item — Banish chosen Villain character.',
            cost: [AbilityHelper.costs.defeatSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.hasSomeSubtype(Subtype.Villain),
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
