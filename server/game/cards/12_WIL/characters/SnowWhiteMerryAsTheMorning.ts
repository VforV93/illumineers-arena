import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Clarion Call\ Whenever this character quests, you may return chosen Seven Dwarfs character of yours to your hand to draw a card. \Never Forgotten\ During an opponent's turn, when this character is banished in a challenge, return this card to your hand.

export default class SnowWhiteMerryAsTheMorning extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '37_WIL',
            internalName: 'snow white_merry as the morning',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Clarion Call] Whenever this character quests, you may return chosen Seven Dwarfs character of yours to your hand to draw a card.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Seven_Dwarfs),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
            ifYouDo: () => ({
                title: 'Draw a card.',
                immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
            }),
        });

        registrar.addTriggeredAbility({
            title: '[Never Forgotten] During an opponent\'s turn, when this character is banished in a challenge, return this card to your hand.',
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source &&
                    event.defeatSource?.type === DefeatSourceType.Attack &&
                    context.game.actionPhaseActivePlayer !== context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
        });
    }
}
