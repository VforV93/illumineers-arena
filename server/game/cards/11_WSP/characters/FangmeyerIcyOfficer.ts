import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class FangmeyerIcyOfficer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '10_WSP',
            internalName: 'fangmeyer_icy officer'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[REQUEST REINFORCEMENTS] When you play this character, you may return a Detective character card from your discard to your hand.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Detective),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
