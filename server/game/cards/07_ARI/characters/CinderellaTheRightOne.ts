import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: IF THE SLIPPER FITS When you play this character, you may put an item card named The Glass Slipper from your discard on the bottom of your deck to gain 3 lore.
// flavor_text: But, you see, I have the other slipper.

export default class CinderellaTheRightOne extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '15_ARI',
            internalName: 'cinderella_the right one',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[IF THE SLIPPER FITS] When you play this character, you may put an item card named The Glass Slipper from your discard on the bottom of your deck to gain 3 lore.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                cardCondition: (card) => card.title.toLowerCase() === 'the glass slipper',
                immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck()
            },
            ifYouDo: {
                title: 'Gain 3 lore.',
                immediateEffect: AbilityHelper.immediateEffects.gainLore({
                    loreAmount: 3,
                    type: GainLoreType.Other
                })
            }
        });
    }
}
