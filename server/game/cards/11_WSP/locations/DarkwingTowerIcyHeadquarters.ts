import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { AbilityRestriction, CardType, EventName, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class DarkwingTowerIcyHeadquarters extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '204_WSP',
            internalName: 'darkwing tower_icy headquarters',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[EVIL VANQUISHED] During your turn, whenever an opposing Villain character is banished, you may ready a character here. If you do, they can\'t quest for the rest of this turn.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Villain) &&
                    event.card.owner === context.source.owner.opponent
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card.isCharacter() && card.isInLocation(context.source), // && context.source.charactersIn.some((c) => c === card),
                immediateEffect: AbilityHelper.immediateEffects.ready()
            },
            ifYouDo: (ifYouDoContext) => {
                const readiedEvents = (ifYouDoContext.events ?? []).filter(
                    (e) => e.name === EventName.OnCardReadied && e.isResolvedOrReplacementResolved
                );
                const actuallyReadiedCards = readiedEvents.map((e) => e.card).filter(Boolean);
                return {
                    title: 'They can\'t quest for the rest of this turn.',
                    thenCondition: () => actuallyReadiedCards.length > 0,
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect(() => ({
                        target: actuallyReadiedCards,
                        effect: AbilityHelper.ongoingEffects.cardCannot({
                            cannot: AbilityRestriction.Quest
                        })
                    }))
                };
            }
        });
    }
}
