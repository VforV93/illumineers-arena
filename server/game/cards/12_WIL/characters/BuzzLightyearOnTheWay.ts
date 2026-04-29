import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Secret Mission\ Whenever you pay 2 {I} or less to play a non-character, draw a card, then choose and discard a card.
// \World's Greatest Toy\ Whenever you pay 2 {I} or less to play a character, deal 1 damage to chosen opposing damaged character.

export default class BuzzLightyearOnTheWay extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '85_WIL',
            internalName: 'buzz lightyear_on the way',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Secret Mission] Whenever you pay 2 <INK_COST> or less to play a non-character, draw a card, then choose and discard a card.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    (event.costs?.resources ?? 0) <= 2 &&
                    !event.card.isCharacter(),
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
            then: {
                title: 'Choose and discard a card.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((ctx) => ({
                    target: ctx.player,
                    amount: 1,
                })),
            },
        });

        registrar.addTriggeredAbility({
            title: '[World\'s Greatest Toy] Whenever you pay 2 <INK_COST> or less to play a character, deal 1 damage to chosen opposing damaged character.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    (event.costs?.resources ?? 0) <= 2 &&
                    event.card.isCharacter(),
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            },
        });
    }
}
