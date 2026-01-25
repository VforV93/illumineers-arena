import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType, ZoneName } from '../../../core/Constants';

export default class BatteringRam extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '101_WSP',
            internalName: 'battering ram',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[FULL FORCE] <EXERT> — Deal 1 damage to chosen damaged character.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 })
            }
        });

        registrar.addActionAbility({
            title: '[BREAK THROUGH] <EXERT>, Banish this item — Banish chosen location.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.defeatSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Location,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
