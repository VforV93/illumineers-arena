import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \The Fates' Design\ When you play this character, you may choose and discard a card. If you do, return chosen character to their player's hand.
// flavor_text: "I . . . said . . . GET . . . OUT!"

export default class RapunzelTowerDefender extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '80_ATV',
            internalName: 'rapunzel_tower defender',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[The Fates\' Design] When you play this character, you may choose and discard a card. If you do, return chosen character to their player\'s hand.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player,
                amount: 1,
                ifYouDoWithDiscardedCards: () => AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: WildcardRelativePlayer.Any,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                }),
            })),
        });
    }
}
