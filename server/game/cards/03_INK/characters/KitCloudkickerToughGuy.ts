import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SKYSURFING When you play this character, you may return chosen opposing character with 2 or less to their player's hand.
// flavor_text: It's been fun, guys, but I got to be going. Yahoooo!

export default class KitCloudkickerToughGuy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '77_INK',
            internalName: 'kit cloudkicker_tough guy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SKYSURFING] When you play this character, you may return chosen opposing character with 2 or less <STRENGTH> to their player\'s hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
