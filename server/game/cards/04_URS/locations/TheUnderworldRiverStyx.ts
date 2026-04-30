import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: SAVE A SOUL Whenever a character quests while here, you may pay 3 to return a character card from your discard to your hand.

export default class TheUnderworldRiverStyx extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '34_URS',
            internalName: 'the underworld_river styx',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[SAVE A SOUL] Whenever a character quests while here, you may pay 3 to return a character card from your discard to your hand.',
            optional: true,
            when: {
                onQuest: (event, context) =>
                    event.card?.isCharacter() &&
                    event.card.isInLocation(context.source) &&
                    context.source.owner === context.player,
            },
            cost: AbilityHelper.costs.abilityActivationResourceCost(3),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
