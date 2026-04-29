import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \Heroic Sacrifice\ When you play this character, you may discard your hand. If you do, return a card from your discard to your hand.
// flavor_text: "I don't care what the Fates say. I make my own destiny."

export default class HerculesYoungRescuer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '123_WIL',
            internalName: 'hercules_young rescuer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Heroic Sacrifice] When you play this character, you may discard your hand. If you do, return a card from your discard to your hand.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.discardEntireHand((context) => ({ target: context.player })),
            ifYouDo: {
                title: 'Return a card from your discard to your hand.',
                targetResolver: {
                    zoneFilter: ZoneName.Discard,
                    controller: RelativePlayer.Self,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                },
            },
        });
    }
}
