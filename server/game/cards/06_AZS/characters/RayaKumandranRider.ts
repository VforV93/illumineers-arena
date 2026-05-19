import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, EventName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: COME ON, LET'S DO THIS Once during your turn, whenever a card is put into your inkwell, you may ready another chosen character of yours. They can't quest for the rest of this turn.

export default class RayaKumandranRider extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '107_AZS',
            internalName: 'raya_kumandran rider',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[COME ON, LET\'S DO THIS] Once during your turn, whenever a card is put into your inkwell, you may ready another chosen character of yours. They can\'t quest for the rest of this turn.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCardInked: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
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
