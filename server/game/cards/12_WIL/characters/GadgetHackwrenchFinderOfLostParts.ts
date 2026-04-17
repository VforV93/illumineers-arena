import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Useful Bits\ When this character leaves play, you may return an item card from your discard to your hand.
// flavor_text: "Golly, I can't believe I almost left the safety pin behind. It's the key to everything!"

export default class GadgetHackwrenchFinderOfLostParts extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '147_WIL',
            internalName: 'gadget hackwrench_finder of lost parts',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Useful Bits] When this character leaves play, you may return an item card from your discard to your hand.',
            when: { [EventName.OnCardLeavesPlay]: (event, context) => event.card === context.source },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
