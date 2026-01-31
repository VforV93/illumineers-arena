import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ChernabogUnnaturalForce extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '77_WSP',
            internalName: 'chernabog_unnatural force'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DARK DANCE] When you play this character, you may shuffle chosen opposing character into their player\'s deck. If you do, that player may play a character from their discard for free.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({
                    shuffle: true
                })
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'That player may play a character from their discard for free.',
                thenCondition: () => ifYouDoContext.target.length > 0,
                targetResolver: {
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Discard,
                    controller: RelativePlayer.Opponent,
                    choosingPlayer: RelativePlayer.Opponent,
                    immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                        playAsType: CardType.Character,
                        playerOverride: RelativePlayer.Opponent,
                        adjustCost: {
                            costAdjustType: CostAdjustType.Free
                        }
                    })
                }
            })
        });
    }
}
