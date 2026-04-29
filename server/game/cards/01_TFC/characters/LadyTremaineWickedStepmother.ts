import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DO IT AGAIN! When you play this character, you may return an action card from your discard to your hand.
// flavor_text: If your chores are done, then clearly you don't have enough of them.

export default class LadyTremaineWickedStepmother extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '85_TFC',
            internalName: 'lady tremaine_wicked stepmother',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DO IT AGAIN!] When you play this character, you may return an action card from your discard to your hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Action,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
