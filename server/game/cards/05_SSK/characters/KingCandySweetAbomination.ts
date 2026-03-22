// rules_text: Shift 3 CHANGING THE CODE When you play this character, you may draw 2 cards, then put a card from your hand on the bottom of your deck.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KingCandySweetAbomination extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '154_SSK',
            internalName: 'king candy_sweet abomination',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[CHANGING THE CODE] When you play this character, you may draw 2 cards, then put a card from your hand on the bottom of your deck.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 }),
            ifYouDo: {
                title: 'Put a card from your hand on the bottom of your deck.',
                immediateEffect: AbilityHelper.immediateEffects.selectCard({
                    controller: RelativePlayer.Self,
                    mode: TargetMode.Exactly,
                    numCards: 1,
                    zoneFilter: ZoneName.Hand,
                    immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck()
                })
            }
        });
    }
}
