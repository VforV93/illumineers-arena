import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THIS IS IT! When you play this character, you may play a location with cost 4 or less for free. TAKE THE HELM Whenever you play a location, this character may move there for free.
// flavor_text: You're gonna rattle the stars, you are. —John Silver

export default class JimHawkinsSpaceTraveler extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '109_INK',
            internalName: 'jim hawkins_space traveler',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[THIS IS IT!] When you play this character, you may play a location with cost 4 or less for free.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Location,
                zoneFilter: ZoneName.Hand,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.hasCost() && card.cost <= 4,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                    playAsType: CardType.Location,
                    adjustCost: { costAdjustType: CostAdjustType.Free },
                }),
            },
        });

        registrar.addTriggeredAbility({
            title: '[TAKE THE HELM] Whenever you play a location, this character may move there for free.',
            optional: true,
            when: {
                [EventName.OnLocationEntersPlay]: (event, context) =>
                    event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.moveToLocation((context) => ({
                target: context.event.card,
                charactersToMove: [context.source],
                ignoreMoveCost: true,
            })),
        });
    }
}
