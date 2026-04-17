import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Easy Shot\ When you play this item, deal 1 damage to chosen character. \Final Arrow\ 1 {I}, Banish this item — Deal 1 damage to chosen character.

export default class MeridaSBow extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '101_WIL',
            internalName: 'merida\'s bow',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Easy Shot] When you play this item, deal 1 damage to chosen character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            },
        });

        registrar.addActionAbility({
            title: '[Final Arrow] 1 <INK_COST>, Banish this item — Deal 1 damage to chosen character.',
            cost: [AbilityHelper.costs.abilityActivationResourceCost(1), AbilityHelper.costs.defeatSelf()],
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            }),
        });
    }
}
