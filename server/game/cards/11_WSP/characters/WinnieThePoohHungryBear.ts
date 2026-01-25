import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class WinnieThePoohHungryBear extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '151_WSP',
            internalName: 'winnie the pooh_hungry bear'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[LOOKING FOR A MORSEL] When you play this character, you may return an item card from your discard to your hand.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
