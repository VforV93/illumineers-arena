import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ON THE TRAIL — If you have a Detective character in play, return an item card from your discard to your hand. Otherwise, put it on the top of your deck.

export default class PlutoCleverCluefinder extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '157_WHI',
            internalName: 'pluto_clever cluefinder',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[ON THE TRAIL] <EXERT> — If you have a Detective character in play, return an item card from your discard to your hand. Otherwise, put it on the top of your deck.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                    condition: () =>
                        context.player.getPlayCharacters({
                            condition: (card) => card.hasSomeSubtype(Subtype.Detective)
                        }).length > 0,
                    onTrue: AbilityHelper.immediateEffects.returnToHand({}),
                    onFalse: AbilityHelper.immediateEffects.moveToTopOfDeck({})
                }))
            }
        });
    }
}
