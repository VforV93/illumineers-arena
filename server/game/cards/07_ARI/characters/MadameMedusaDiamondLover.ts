import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import * as Helpers from '../../../core/utils/Helpers';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SEARCH THE SWAMP Whenever this character quests, you may deal 2 damage to another chosen character of yours to put the top 3 cards of chosen player's deck into their discard.

export default class MadameMedusaDiamondLover extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '53_ARI',
            internalName: 'madame medusa_diamond lover',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[SEARCH THE SWAMP] Whenever this character quests, you may deal 2 damage to another chosen character of yours to put the top 3 cards of chosen player\'s deck into their discard.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
            },
            ifYouDo: (context) => ({
                title: 'Mill the top 3 cards of chosen player\'s deck.',
                thenCondition: () => Helpers.asArray(context.target).length > 0,
                immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                    amountOfChoices: 1,
                    choices: () => ({
                        ['Your deck']: AbilityHelper.immediateEffects.discardFromDeck({ amount: 3, target: context.player }),
                        ['Opponent\'s deck']: AbilityHelper.immediateEffects.discardFromDeck({ amount: 3, target: context.player.opponent })
                    })
                })
            })
        });
    }
}
