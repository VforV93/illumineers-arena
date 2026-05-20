import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class CastleOfTheHornedKingBastionOfEvil extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '170_WHI',
            internalName: 'castle of the horned king_bastion of evil',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[INTO THE GLOOM] Once during your turn, whenever a character quests while here, you may ready chosen item.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onQuest: (event, context) =>
                    event.card?.isCharacter() &&
                    event.card.isInLocation(context.source) &&
                    context.source.owner === context.player
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.ready()
            }
        });
    }
}
