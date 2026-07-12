import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Stealing In\ When you play this character, if you have a character with <Evasive> in play, you may return chosen character, item, or location with cost 2 or less to their player's hand.
// flavor_text: "I've got my dinner. Where's yours, Tod?"

export default class VixeyExpertFisher extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '46_ATV',
            internalName: 'vixey_expert fisher',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Stealing In] When you play this character, if you have a character with Evasive in play, you may return chosen character, item, or location with cost 2 or less to their player\'s hand.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.hasSomePlayCharacter({ condition: (c) => c.hasSomeKeyword(KeywordName.Evasive) }),
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    canChooseNoCards: true,
                    cardTypeFilter: [CardType.Character, CardType.Item, CardType.Location],
                    controller: WildcardRelativePlayer.Any,
                    zoneFilter: WildcardZoneName.AnyPlay,
                    cardCondition: (card) => card.hasCost() && card.cost <= 2,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
