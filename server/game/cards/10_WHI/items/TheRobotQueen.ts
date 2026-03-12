import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, EventName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TheRobotQueen extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '199_WHI',
            internalName: 'the robot queen',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[MAJOR MALFUNCTION] Whenever you play a character, you may pay 1 and banish this item to deal 2 damage to chosen character.',
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.card.isCharacter() &&
                    event.card.controller === context.source.owner
            },
            optional: true,
            cost: [
                AbilityHelper.costs.abilityActivationResourceCost(1),
                AbilityHelper.costs.defeatSelf()
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
            }
        });
    }
}
