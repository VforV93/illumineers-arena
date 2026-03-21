import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: CONSIDER THE COCONUT Whenever you play a character, you may remove up to 2 damage from chosen character.
export default class CoconutBasket extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '166_TFC',
            internalName: 'coconut basket',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[CONSIDER THE COCONUT] Whenever you play a character, you may remove up to 2 damage from chosen character.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isCharacter() && event.player === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 2,
                canDistributeLess: true,
                canChooseNoTargets: true,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                maxTargets: 1,
                isRemoving: true,
            }),
        });
    }
}
