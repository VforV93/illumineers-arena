import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class ThreeArrows extends ActionCard {
    protected override getImplementationId () {
        return { id: '197_WIL', internalName: 'three arrows' };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Deal 2 damage to chosen character. Then, you may deal 1 damage to another chosen character.',
            targetResolver: {
                cardTypeFilter: CardType.Character, zoneFilter: ZoneName.Character, controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
            },
            then: (context) => ({
                title: 'You may deal 1 damage to another chosen character.',
                targetResolver: {
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Character, zoneFilter: ZoneName.Character, controller: WildcardRelativePlayer.Any,
                    cardCondition: (card) => card.uuid !== context.target?.uuid,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
                },
            }),
        });
    }
}
