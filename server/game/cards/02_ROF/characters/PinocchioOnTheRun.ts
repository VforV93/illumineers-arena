import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Pinocchio.) LISTEN TO YOUR CONSCIENCE When you play this character, you may return chosen character or item with cost 3 or less to their player's hand.
// flavor_text: He raced into the Inklands without a thought.

export default class PinocchioOnTheRun extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '57_ROF',
            internalName: 'pinocchio_on the run',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[LISTEN TO YOUR CONSCIENCE] When you play this character, you may return chosen character or item with cost 3 or less to their player\'s hand.',
            optional: true,
            targetResolver: {
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                cardCondition: (card) => card.hasCost() && card.cost <= 3 && (card.isCharacter() || card.isItem()),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
