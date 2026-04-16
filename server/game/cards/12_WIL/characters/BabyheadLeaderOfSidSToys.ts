import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Tighten the Bolts\ Whenever you pay 2 {I} or less to play a card, chosen character gets +2 {S} this turn. \Replacement Parts\ During your turn, whenever one of your other characters is banished, draw a card.

export default class BabyheadLeaderOfSidSToys extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '119_WIL',
            internalName: 'babyhead_leader of sid\'s toys',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Tighten the Bolts] Whenever you pay 2 <INK_COST> or less to play a card, chosen character gets +2 <STRENGTH> this turn.',
            when: { onCardPlayed: (event, context) => event.card.controller === context.source.controller && (event.costs?.resources ?? 0) <= 2 },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                }),
            },
        });
        registrar.addTriggeredAbility({
            title: '[Replacement Parts] During your turn, whenever one of your other characters is banished, draw a card.',
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}
