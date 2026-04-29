import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \Just the Spot\ During your turn, whenever this character becomes exerted, you may play a location from your hand or discard with cost 4 or less for free. \Hold Fast\ While this character is at a location, whenever a location is challenged and banished, you may deal 4 damage to chosen character.

export default class FergusOutpostBuilder extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '194_WIL',
            internalName: 'fergus_outpost builder',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Just the Spot] During your turn, whenever this character becomes exerted, you may play a location from your hand or discard with cost 4 or less for free.',
            optional: true,
            when: {
                [EventName.OnCardExerted]: (event, context) =>
                    event.card === context.source &&
                    context.game.actionPhaseActivePlayer === context.source.owner,
            },
            targetResolver: {
                canChooseNoCards: true,
                zoneFilter: [ZoneName.Hand, ZoneName.Discard],
                cardTypeFilter: CardType.Location,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.hasCost() && card.cost <= 4,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                    playAsType: CardType.Location,
                    adjustCost: { costAdjustType: CostAdjustType.Free },
                    canPlayFromAnyZone: true,
                }),
            },
        });

        registrar.addTriggeredAbility({
            title: '[Hold Fast] While this character is at a location, whenever a location is challenged and banished, you may deal 4 damage to chosen character.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    context.source.isInAnyLocation() &&
                    event.card.isLocation() &&
                    event.defeatSource?.type === DefeatSourceType.Attack,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 4 }),
            },
        });
    }
}
