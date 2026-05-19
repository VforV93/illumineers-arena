import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \Find That Vision\ Once during your turn, whenever you remove damage from one of your characters, you may look at the top 2 cards of your deck. Put one into your hand and the other on the bottom of your deck. \You'll Be Okay\ Whenever this character quests, you may remove all damage from chosen character.

export default class BrunoMadrigalOasisOracle extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '154_WIL',
            internalName: 'bruno madrigal_oasis oracle',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Find That Vision] Once during your turn, whenever you remove damage from one of your characters, you may look at the top 2 cards of your deck. Put one into your hand and the other on the bottom of your deck.',
            optional: true,
            limit: this.game.abilityLimit.perRound(1),
            when: {
                [EventName.OnDamageHealed]: (event, context) =>
                    event.isRemoving &&
                    event.player === context.source.owner &&
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card?.isCharacter() &&
                    event.card.owner === context.source.owner &&
                    event.damageHealed >= 1,
            },
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                activePromptTitle: 'Select a card to put into your hand and the other on the bottom of your deck.',
                searchCount: 2,
                selectCount: 1,
                revealSelected: false,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
            }),
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[You\'ll Be Okay] Whenever this character quests, you may remove all damage from chosen character.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.heal((context) => ({ amount: context.target?.damage ?? 0, isRemoving: true })),
            },
        });
    }
}
